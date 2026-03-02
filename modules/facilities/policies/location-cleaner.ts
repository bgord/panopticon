import type * as bg from "@bgord/bun";
import type * as Commands from "+facilities/commands";
import * as Events from "+facilities/events";
import type * as Queries from "+facilities/queries";

type AcceptedEvent = Events.LocationDeletedEventType;

type AcceptedCommand = Commands.LocationDeleteCommandType;

type Dependencies = {
  EventBus: bg.EventBusLike<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  CommandBus: bg.CommandBusLike<AcceptedCommand>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  ListLocationFrameKeys: Queries.ListLocationFrameKeys;
};

export class LocationCleaner {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Events.LOCATION_DELETED_EVENT,
      deps.EventHandler.handle(this.onLocationDeletedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationDeletedEvent(event: Events.LocationDeletedEventType) {}
}
