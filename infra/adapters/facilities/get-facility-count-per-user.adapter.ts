import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

class GetFacilityCounterPerUserQueryDrizzle implements Facilities.Queries.GetFacilityCountPerUser {
  async execute(_userId: Auth.VO.UserIdType) {
    return v.parse(tools.IntegerNonNegative, 0);
  }
}

export const GetFacilityCounterPerUserQuery = new GetFacilityCounterPerUserQueryDrizzle();
