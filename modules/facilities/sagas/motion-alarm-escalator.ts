import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";
import { MotionAlarmEscalateCommand } from "../commands/MOTION_ALARM_ESCALATE_COMMAND";
import { MOTION_ALARM_ESCALATED_EVENT } from "../events/MOTION_ALARM_ESCALATED_EVENT";
import { MotionAlarmEscalationNotificationComposer } from "../services/motion-alarm-escalation-notification-composer";

type AcceptedEvent =
  bg.System.Events.HourHasPassedEventType | Facilities.Events.MotionAlarmEscalatedEventType;
type AcceptedCommand = Facilities.Commands.MotionAlarmEscalateCommandType;
type AcceptedJob = bg.System.Jobs.SendEmailJobType;

type Config = { EMAIL_FROM: tools.EmailType };

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  CommandBus: bg.CommandBusPort<AcceptedCommand>;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  EventHandler: bg.EventHandlerStrategy;
  UserContactOHQ: Auth.OHQ.UserContactOHQ;
  ListMotionAlarmsToEscalateQuery: Facilities.Queries.ListMotionAlarmsToEscalate;
};

export class MotionAlarmEscalator {
  // Stryker disable all
  constructor(
    private readonly config: Config,
    private readonly deps: Dependencies,
  ) {
    deps.EventBus.on(
      bg.System.Events.HOUR_HAS_PASSED_EVENT,
      deps.EventHandler.handle(this.onHourHasPassedEvent.bind(this)),
    );
    deps.EventBus.on(
      MOTION_ALARM_ESCALATED_EVENT,
      deps.EventHandler.handle(this.onMotionAlarmEscalatedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onHourHasPassedEvent(_event: bg.System.Events.HourHasPassedEventType) {
    const backlog = await this.deps.ListMotionAlarmsToEscalateQuery.execute();

    for (const { id, ownerId, revision } of backlog) {
      try {
        const command = bg.command(
          MotionAlarmEscalateCommand,
          {
            revision: new tools.Revision(revision),
            payload: { motionAlarmId: id, requesterId: ownerId },
          },
          this.deps,
        );

        await this.deps.CommandBus.emit(command);
      } catch {}
    }
  }

  async onMotionAlarmEscalatedEvent(event: Facilities.Events.MotionAlarmEscalatedEventType) {
    const contact = await this.deps.UserContactOHQ.getPrimary(event.payload.ownerId);

    if (!contact?.address) return;

    const composer = new MotionAlarmEscalationNotificationComposer();
    const notification = composer.compose(
      event.payload.facilityId,
      event.payload.locationId,
      event.payload.motionAlarmId,
    );

    const job = bg.job(
      bg.System.Jobs.SendEmailJobSchema,
      { from: this.config.EMAIL_FROM, to: contact.address, ...notification },
      this.deps,
    );

    await this.deps.JobDispatcher.enqueue(job);
  }
}
