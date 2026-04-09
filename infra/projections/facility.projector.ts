import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  EventBus: bg.EventBusPort<
    Facilities.Events.FacilityCreatedEventType | Facilities.Events.FacilityDeletedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class FacilityProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.FACILITY_CREATED_EVENT,
      deps.EventHandler.handle(this.onFacilityCreatedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.FACILITY_DELETED_EVENT,
      deps.EventHandler.handle(this.onFacilityDeletedEvent.bind(this)),
    );
  }

  async onFacilityCreatedEvent(_event: Facilities.Events.FacilityCreatedEventType) {}

  async onFacilityDeletedEvent(_event: Facilities.Events.FacilityDeletedEventType) {}
}
