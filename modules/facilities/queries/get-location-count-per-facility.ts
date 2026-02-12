import type * as tools from "@bgord/tools";
import type * as VO from "+facilities/value-objects";

export interface GetLocationCountPerFacility {
  execute(facilityId: VO.FacilityIdType): Promise<tools.IntegerNonNegativeType>;
}
