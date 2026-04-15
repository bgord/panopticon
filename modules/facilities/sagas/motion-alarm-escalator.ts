import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";

type AcceptedEvent =
  | bg.System.Events.HourHasPassedEventType
  | Facilities.Events.MotionAlarmEscalatedEventType;
type AcceptedCommand = Facilities.Commands.MotionAlarmEscalateCommandType;
type AcceptedJob = Facilities.Jobs.SendEmailJobType;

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
      Facilities.Events.MOTION_ALARM_ESCALATED_EVENT,
      deps.EventHandler.handle(this.onMotionAlarmEscalatedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onHourHasPassedEvent(_event: bg.System.Events.HourHasPassedEventType) {
    const backlog = await this.deps.ListMotionAlarmsToEscalateQuery.execute(
      Facilities.Aggregates.MotionAlarm.MOTION_ALARM_ESCALATION_THRESHOLD,
    );

    for (const { id, ownerId, revision } of backlog) {
      try {
        const command = bg.command(
          Facilities.Commands.MotionAlarmEscalateCommand,
          { revision: new tools.Revision(revision), payload: { motionAlarmId: id, ownerId } },
          this.deps,
        );

        await this.deps.CommandBus.emit(command);
      } catch {}
    }
  }

  async onMotionAlarmEscalatedEvent(event: Facilities.Events.MotionAlarmEscalatedEventType) {
    const contact = await this.deps.UserContactOHQ.getPrimary(event.payload.ownerId);

    if (!contact?.address) return;

    const composer = new Facilities.Services.MotionAlarmEscalationNotificationComposer();
    const notification = composer.compose(
      event.payload.facilityId,
      event.payload.locationId,
      event.payload.motionAlarmId,
    );

    const job = bg.job(
      Facilities.Jobs.SendEmailJobSchema,
      { from: this.config.EMAIL_FROM, to: contact.address, ...notification },
      this.deps,
    );

    await this.deps.JobDispatcher.enqueue(job);
  }
}
