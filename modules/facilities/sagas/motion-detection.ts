import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type AcceptedEvent = Facilities.Events.LocationFrameCapturedEventType;
type AcceptedCommand = Facilities.Commands.MotionAlarmRaiseCommandType;

type Config = { motionDetectionSimilarityThreshold: Facilities.VO.MotionDetectionSimilarityThresholdType };

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  CommandBus: bg.CommandBusPort<AcceptedCommand>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  GetCorrespondingLocationFrameQuery: Facilities.Queries.GetCorrespondingLocationFrame;
  GetLocationOwnerQuery: Facilities.Queries.GetLocationOwner;
  MotionDetector: Facilities.Ports.MotionDetector;
};

export class MotionDetection {
  // Stryker disable all
  constructor(
    private readonly config: Config,
    private readonly deps: Dependencies,
  ) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT,
      deps.EventHandler.handle(this.onLocationFrameCapturedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationFrameCapturedEvent(event: Facilities.Events.LocationFrameCapturedEventType) {
    const correspondingFrame = await this.deps.GetCorrespondingLocationFrameQuery.execute(
      event.payload.locationId,
      event.payload.frameCaptureIntervalMinutes,
      event.payload.key,
      event.payload.timestamp,
    );

    if (!correspondingFrame) return;

    const motionDetected = await this.deps.MotionDetector.detect(
      event.payload.key,
      correspondingFrame,
      this.config.motionDetectionSimilarityThreshold,
    );

    if (!motionDetected) return;

    const ownerId = await this.deps.GetLocationOwnerQuery.execute(event.payload.locationId);

    if (!ownerId) return;

    const command = bg.command(
      Facilities.Commands.MotionAlarmRaiseCommand,
      {
        payload: {
          motionAlarmId: v.parse(Facilities.VO.MotionAlarmId, this.deps.IdProvider.generate()),
          facilityId: event.payload.facilityId,
          locationId: event.payload.locationId,
          ownerId,
          triggers: [event.payload.key, correspondingFrame],
        },
      },
      this.deps,
    );

    await this.deps.CommandBus.emit(command);
  }
}
