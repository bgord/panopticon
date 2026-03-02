import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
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
  RemoteFileStorage: bg.RemoteFileStoragePort;
  Sleeper: bg.SleeperPort;
  ListLocationFrameKeys: Queries.ListLocationFrameKeys;
};

type LocationCleanerConfigType = { batch: tools.IntegerPositiveType; interval: tools.Duration };

export class LocationCleaner {
  // Stryker disable all
  constructor(
    private readonly config: LocationCleanerConfigType,
    private readonly deps: Dependencies,
  ) {
    deps.EventBus.on(
      Events.LOCATION_DELETED_EVENT,
      deps.EventHandler.handle(this.onLocationDeletedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationDeletedEvent(event: Events.LocationDeletedEventType) {
    const keys = await this.deps.ListLocationFrameKeys.execute(event.payload.locationId);

    const batches = tools.batch(keys, this.config.batch);

    for (const batch of batches) {
      await Promise.all(batch.map((key) => this.deps.RemoteFileStorage.delete(key)));
      await this.deps.Sleeper.wait(this.config.interval);
    }
  }
}
