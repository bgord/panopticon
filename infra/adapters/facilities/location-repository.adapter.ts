import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as Facilities from "+facilities";

type Config = { snapshot: tools.IntegerPositiveType };
type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Facilities.Aggregates.LocationEventType>;
};

class LocationRepositoryInternal implements Facilities.Ports.LocationRepositoryPort {
  constructor(
    private readonly config: Config,
    private readonly deps: Dependencies,
  ) {}

  async load(id: Facilities.VO.LocationIdType): Promise<Facilities.Aggregates.Location> {
    const stream = Facilities.Aggregates.Location.getStream(id);
    const registry = new bg.EventValidatorRegistryAdapter<Facilities.Events.LocationSnapshotEventType>({
      [Facilities.Events.LOCATION_SNAPSHOT_EVENT]: Facilities.Events.LocationSnapshotEvent,
    });

    const snapshot = await this.deps.EventStore.findLast(registry, stream);

    const history = await this.deps.EventStore.find(Facilities.Aggregates.Location.registry, stream, {
      fromRevision: snapshot?.revision,
    });
    return Facilities.Aggregates.Location.build(id, history, this.deps);
  }

  async save(aggregate: Facilities.Aggregates.Location): Promise<void> {
    const events = [...aggregate.pullEvents()];

    if (aggregate.revision.value > 0 && aggregate.revision.value % this.config.snapshot === 0) {
      const snapshot = bg.event(
        Facilities.Events.LocationSnapshotEvent,
        Facilities.Aggregates.Location.getStream(aggregate.id),
        {
          id: aggregate.id,
          revision: aggregate.revision.value,
          status: aggregate.status,
          facilityId: aggregate.facilityId!,
          frameCaptureInterval: aggregate.frameCaptureInterval!,
          frameRetentionDuration: aggregate.frameRetentionDuration!,
          ingestionKeyHash: aggregate.ingestionKeyHash!.get(),
          lastFrameCapturedAt: aggregate.lastFrameCapturedAt?.ms ?? null,
          name: aggregate.name!,
          creatorId: aggregate.creatorId!,
        },
        this.deps,
      );

      events.push(snapshot);
    }

    await this.deps.EventStore.save(events);
  }
}

export function createLocationRepository(
  config: Config,
  deps: Dependencies,
): Facilities.Ports.LocationRepositoryPort {
  return new LocationRepositoryInternal(config, deps);
}
