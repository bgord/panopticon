import type * as Facilities from "+facilities";

export interface FacilityRepositoryPort {
  load(id: Facilities.VO.FacilityIdType): Promise<Facilities.Aggregates.Facility>;
  save(aggregate: Facilities.Aggregates.Facility): Promise<void>;
}
