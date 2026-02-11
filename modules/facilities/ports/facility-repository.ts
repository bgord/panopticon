import type { Facility } from "+facilities/aggregates";
import type * as VO from "+facilities/value-objects";

export interface FacilityRepositoryPort {
  load(id: VO.FacilityIdType): Promise<Facility>;
  save(aggregate: Facility): Promise<void>;
}
