import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";
import { LocationAlarmSettings } from "../aggregates/location-alarm-settings";
import { MotionAlarmRaiseCommand } from "../commands/MOTION_ALARM_RAISE_COMMAND";
import { LOCATION_FRAME_CAPTURED_EVENT } from "../events/LOCATION_FRAME_CAPTURED_EVENT";
import { MOTION_ALARM_RAISED_EVENT } from "../events/MOTION_ALARM_RAISED_EVENT";
import { MotionDetectionNotificationComposer } from "../services/motion-detection-notification-composer";
import { MotionAlarmId } from "../value-objects/motion-alarm-id";

type AcceptedEvent =
  | Facilities.Events.LocationFrameCapturedEventV2Type
  | Facilities.Events.MotionAlarmRaisedEventV2Type;
type AcceptedCommand = Facilities.Commands.MotionAlarmRaiseCommandType;
type AcceptedJob = bg.System.Jobs.SendEmailJobType;

type Config = { EMAIL_FROM: tools.EmailType };

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  EventHandler: bg.EventHandlerStrategy;
  CommandBus: bg.CommandBusPort<AcceptedCommand>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  GetCorrespondingLocationFrameQuery: Facilities.Queries.GetCorrespondingLocationFrame;
  GetLocationOwnerQuery: Facilities.Queries.GetLocationOwner;
  UserContactOHQ: Auth.OHQ.UserContactOHQ;
  MotionDetector: Facilities.Ports.MotionDetector;
  GetLocationAlarmSettingsQuery: Facilities.Queries.GetLocationAlarmSettings;
};

export class MotionDetection {
  // Stryker disable all
  constructor(
    private readonly config: Config,
    private readonly deps: Dependencies,
  ) {
    deps.EventBus.on(
      LOCATION_FRAME_CAPTURED_EVENT,
      deps.EventHandler.handle(this.onLocationFrameCapturedEvent.bind(this)),
    );
    deps.EventBus.on(
      MOTION_ALARM_RAISED_EVENT,
      deps.EventHandler.handle(this.onMotionAlarmRaisedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationFrameCapturedEvent(event: Facilities.Events.LocationFrameCapturedEventV2Type) {
    const settings = await this.deps.GetLocationAlarmSettingsQuery.execute(event.payload.locationId);
    if (!settings) return;

    const cutoff = tools.Timestamp.fromValueSafe(event.payload.timestamp).subtract(
      tools.Duration.Minutes(
        event.payload.frameCaptureIntervalMinutes * LocationAlarmSettings.LOOKBACK_MULTIPLIER,
      ),
    );

    const correspondingFrame = await this.deps.GetCorrespondingLocationFrameQuery.execute(
      event.payload.locationId,
      event.payload.key,
      cutoff.ms,
      event.payload.timestamp,
    );
    if (!correspondingFrame) return;

    const ownerId = await this.deps.GetLocationOwnerQuery.execute(event.payload.locationId);
    if (!ownerId) return;

    const motion = await this.deps.MotionDetector.detect(
      event.payload.key,
      correspondingFrame,
      settings.motionAlarmSimilarityThreshold,
    );
    if (!motion.detected) return;

    const command = bg.command(
      MotionAlarmRaiseCommand,
      {
        payload: {
          motionAlarmId: v.parse(MotionAlarmId, this.deps.IdProvider.generate()),
          facilityId: event.payload.facilityId,
          locationId: event.payload.locationId,
          ownerId,
          triggers: [event.payload.key, correspondingFrame],
          motionAlarmSimilarityThreshold: settings.motionAlarmSimilarityThreshold,
          motionAlarmEscalationThreshold: settings.motionAlarmEscalationThreshold,
          similarity: motion.similarity,
          detector: this.deps.MotionDetector.name,
        },
      },
      this.deps,
    );

    await this.deps.CommandBus.emit(command);
  }

  async onMotionAlarmRaisedEvent(event: Facilities.Events.MotionAlarmRaisedEventV2Type) {
    const contact = await this.deps.UserContactOHQ.getPrimary(event.payload.ownerId);

    if (!contact?.address) return;

    const notification = new MotionDetectionNotificationComposer().compose(
      event.payload.facilityId,
      event.payload.locationId,
    );

    const job = bg.job(
      bg.System.Jobs.SendEmailJobSchema,
      { from: this.config.EMAIL_FROM, to: contact.address, ...notification },
      this.deps,
    );

    await this.deps.JobDispatcher.enqueue(job);
  }
}
