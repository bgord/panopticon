import * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";

type AcceptedEvent = bg.System.Events.HourHasPassedEventType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  ListMotionAlarmsToEscalateQuery: Facilities.Queries.ListMotionAlarmsToEscalate;
};

export class MotionAlarmEscalator {
  // Stryker disable all
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      bg.System.Events.HOUR_HAS_PASSED_EVENT,
      deps.EventHandler.handle(this.onHourHasPassedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onHourHasPassedEvent(_event: bg.System.Events.HourHasPassedEventType) {}
}
