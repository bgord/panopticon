import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Facilities.Aggregates.FacilityEventType>;
};

class FacilityRepositoryInternal implements Facilities.Ports.FacilityRepositoryPort {
  constructor(private readonly deps: Dependencies) {}

  async load(id: Facilities.VO.FacilityIdType): Promise<Facilities.Aggregates.Facility> {
    const history = await this.deps.EventStore.find(
      Facilities.Aggregates.Facility.registry,
      Facilities.Aggregates.Facility.getStream(id),
    );
    return Facilities.Aggregates.Facility.build(id, history, this.deps);
  }

  async save(aggregate: Facilities.Aggregates.Facility): Promise<void> {
    await this.deps.EventStore.save(aggregate.pullEvents());
  }
}

export function createFacilityRepository(deps: Dependencies): Facilities.Ports.FacilityRepositoryPort {
  return new FacilityRepositoryInternal(deps);
}
