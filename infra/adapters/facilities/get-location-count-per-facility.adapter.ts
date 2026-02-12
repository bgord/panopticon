import * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

class GetLocationCountPerFacilityQueryDrizzle implements Facilities.Queries.GetLocationCountPerFacility {
  async execute(_facilityId: Facilities.VO.FacilityIdType) {
    return tools.IntegerNonNegative.parse(0);
  }
}

export const GetLocationCountPerFacilityQuery = new GetLocationCountPerFacilityQueryDrizzle();
