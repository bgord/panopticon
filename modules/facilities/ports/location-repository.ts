import type * as Facilities from "+facilities";

export interface LocationRepositoryPort {
  load(id: Facilities.VO.LocationIdType): Promise<Facilities.Aggregates.Location>;
  save(aggregate: Facilities.Aggregates.Location): Promise<void>;
}
