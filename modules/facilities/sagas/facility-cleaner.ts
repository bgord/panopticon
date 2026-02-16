import * as bg from "@bgord/bun";
import * as Commands from "+facilities/commands";
import * as Events from "+facilities/events";
import type * as Ports from "+facilities/ports";
import type * as Queries from "+facilities/queries";

type AcceptedEvent = Events.FacilityDeletedEventType;

type AcceptedCommand = Commands.LocationDeleteCommandType;

type Dependencies = {
  EventBus: bg.EventBusLike<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  CommandBus: bg.CommandBusLike<AcceptedCommand>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  ListFacilityLocationIds: Queries.ListFacilityLocationIds;
  repo: Ports.LocationRepositoryPort;
};

export class FacilityCleaner {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Events.FACILITY_DELETED_EVENT,
      deps.EventHandler.handle(this.onFacilityDeleteEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onFacilityDeleteEvent(event: Events.FacilityDeletedEventType) {
    const locationIds = await this.deps.ListFacilityLocationIds.execute(event.payload.facilityId);

    for (const locationId of locationIds) {
      const location = await this.deps.repo.load(locationId);

      const command = Commands.LocationDeleteCommand.parse({
        ...bg.createCommandEnvelope(this.deps),
        name: Commands.LOCATION_DELETE_COMMAND,
        revision: location.revision,
        payload: {
          facilityId: event.payload.facilityId,
          locationId: location.id,
          requesterId: event.payload.requesterId,
        },
      } satisfies Commands.LocationDeleteCommandType);

      await this.deps.CommandBus.emit(Commands.LOCATION_DELETE_COMMAND, command);
    }
  }
}
