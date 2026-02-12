import type { Location } from "+facilities/aggregates";
import type * as VO from "+facilities/value-objects";

export interface LocationRepositoryPort {
  load(id: VO.LocationIdType): Promise<Location>;
  save(aggregate: Location): Promise<void>;
}
