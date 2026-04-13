import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";

type AcceptedEvent = Facilities.Events.LocationDeletedEventType;
type AcceptedCommand = Facilities.Commands.LocationDeleteCommandType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  CommandBus: bg.CommandBusPort<AcceptedCommand>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  RemoteFileStorage: bg.RemoteFileStoragePort;
  Sleeper: bg.SleeperPort;
  ListLocationFrameKeysQuery: Facilities.Queries.ListLocationFrameKeys;
};

type Config = { batch: tools.IntegerPositiveType; interval: tools.Duration };

export class LocationDeleter {
  // Stryker disable all
  constructor(
    private readonly config: Config,
    private readonly deps: Dependencies,
  ) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_DELETED_EVENT,
      deps.EventHandler.handle(this.onLocationDeletedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationDeletedEvent(event: Facilities.Events.LocationDeletedEventType) {
    const keys = await this.deps.ListLocationFrameKeysQuery.execute(event.payload.locationId);

    const batches = tools.batch(keys, this.config.batch);

    for (const batch of batches) {
      await Promise.all(batch.map((key) => this.deps.RemoteFileStorage.delete(key)));
      await this.deps.Sleeper.wait(this.config.interval);
    }
  }
}
