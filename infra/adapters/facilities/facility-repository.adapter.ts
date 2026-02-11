import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import type { EventStoreType } from "+infra/tools/event-store";

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort; EventStore: EventStoreType };

class FacilityRepositoryInternal implements Facilities.Ports.FacilityRepositoryPort {
  constructor(private readonly deps: Dependencies) {}

  async load(id: Facilities.VO.FacilityIdType) {
    const history = await this.deps.EventStore.find(
      Facilities.Aggregates.Facility.events,
      Facilities.Aggregates.Facility.getStream(id),
    );
    return Facilities.Aggregates.Facility.build(id, history, this.deps);
  }

  async save(aggregate: Facilities.Aggregates.Facility) {
    await this.deps.EventStore.save(aggregate.pullEvents());
  }
}

export function createFacilityRepository(deps: Dependencies): Facilities.Ports.FacilityRepositoryPort {
  return new FacilityRepositoryInternal(deps);
}
