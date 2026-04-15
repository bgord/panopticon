import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";

type AcceptedEvent =
  | bg.System.Events.HourHasPassedEventType
  | Facilities.Events.MotionAlarmEscalatedEventType;
type AcceptedCommand = Facilities.Commands.MotionAlarmEscalateCommandType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  CommandBus: bg.CommandBusPort<AcceptedCommand>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  EventHandler: bg.EventHandlerStrategy;
  ListMotionAlarmsToEscalateQuery: Facilities.Queries.ListMotionAlarmsToEscalate;
};

export class MotionAlarmEscalator {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      bg.System.Events.HOUR_HAS_PASSED_EVENT,
      deps.EventHandler.handle(this.onHourHasPassedEvent.bind(this)),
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
}
