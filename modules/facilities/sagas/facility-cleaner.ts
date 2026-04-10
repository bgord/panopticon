import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type AcceptedEvent = Facilities.Events.FacilityDeletedEventType;

type AcceptedCommand = Facilities.Commands.LocationDeleteCommandType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  CommandBus: bg.CommandBusPort<AcceptedCommand>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  ListFacilityLocationIdsQuery: Facilities.Queries.ListFacilityLocationIds;
  repo: Facilities.Ports.LocationRepositoryPort;
};

export class FacilityCleaner {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.FACILITY_DELETED_EVENT,
      deps.EventHandler.handle(this.onFacilityDeleteEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onFacilityDeleteEvent(event: Facilities.Events.FacilityDeletedEventType) {
    const locationIds = await this.deps.ListFacilityLocationIdsQuery.execute(event.payload.facilityId);

    for (const locationId of locationIds) {
      const location = await this.deps.repo.load(locationId);

      const command = bg.command(
        Facilities.Commands.LocationDeleteCommand,
        {
          revision: location.revision,
          payload: {
            facilityId: event.payload.facilityId,
            locationId: location.id,
            requesterId: event.payload.requesterId,
          },
        },
        this.deps,
      );

      await this.deps.CommandBus.emit(command);
    }
  }
}
