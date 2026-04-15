import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type AcceptedEvent = Facilities.Events.LocationRegisteredEventType;

type Dependencies = { EventBus: bg.EventBusPort<AcceptedEvent>; EventHandler: bg.EventHandlerStrategy };

export class LocationAlarmSettingsCreator {
  // Stryker disable all
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_REGISTERED_EVENT,
      deps.EventHandler.handle(this.onLocationRegisteredEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationRegisteredEvent(_event: Facilities.Events.LocationRegisteredEventType) {}
}
