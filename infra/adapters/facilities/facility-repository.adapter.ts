import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  EventStore: bg.EventStorePort<Facilities.Aggregates.FacilityEventType>;
};

class FacilityRepositoryInternal implements Facilities.Ports.FacilityRepositoryPort {
  constructor(private readonly deps: Dependencies) {}

  async load(id: Facilities.VO.FacilityIdType) {
    const registry = new bg.EventValidatorRegistryZodAdapter<Facilities.Aggregates.FacilityEventType>(
      Facilities.Aggregates.Facility.events,
    );

    const history = await this.deps.EventStore.find(registry, Facilities.Aggregates.Facility.getStream(id));
    return Facilities.Aggregates.Facility.build(id, history, this.deps);
  }

  async save(aggregate: Facilities.Aggregates.Facility) {
    await this.deps.EventStore.save(aggregate.pullEvents());
  }
}

export function createFacilityRepository(deps: Dependencies): Facilities.Ports.FacilityRepositoryPort {
  return new FacilityRepositoryInternal(deps);
}
