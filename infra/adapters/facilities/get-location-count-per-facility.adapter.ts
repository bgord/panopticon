import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Facilities from "+facilities";

class GetLocationCountPerFacilityQueryDrizzle implements Facilities.Queries.GetLocationCountPerFacility {
  async execute(_facilityId: Facilities.VO.FacilityIdType) {
    return v.parse(tools.IntegerNonNegative, 0);
  }
}

export const GetLocationCountPerFacilityQuery = new GetLocationCountPerFacilityQueryDrizzle();
