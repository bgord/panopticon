import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

export interface GetLocationCountPerFacility {
  execute(facilityId: Facilities.VO.FacilityIdType): Promise<tools.IntegerNonNegativeType>;
}
