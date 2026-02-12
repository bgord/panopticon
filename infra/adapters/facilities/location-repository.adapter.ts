import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import type { EventStoreType } from "+infra/tools/event-store";

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort; EventStore: EventStoreType };

class LocationRepositoryInternal implements Facilities.Ports.LocationRepositoryPort {
  constructor(private readonly deps: Dependencies) {}

  async load(id: Facilities.VO.LocationIdType) {
    const history = await this.deps.EventStore.find(
      Facilities.Aggregates.Location.events,
      Facilities.Aggregates.Location.getStream(id),
    );
    return Facilities.Aggregates.Location.build(id, history, this.deps);
  }

  async save(aggregate: Facilities.Aggregates.Location) {
    await this.deps.EventStore.save(aggregate.pullEvents());
  }
}

export function createLocationRepository(deps: Dependencies): Facilities.Ports.LocationRepositoryPort {
  return new LocationRepositoryInternal(deps);
}
