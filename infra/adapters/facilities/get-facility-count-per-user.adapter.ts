import * as tools from "@bgord/tools";
import { eq } from "drizzle-orm";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetFacilityCounterPerUserQueryDrizzle implements Facilities.Queries.GetFacilityCountPerUser {
  async execute(userId: Auth.VO.UserIdType): Promise<tools.IntegerNonNegativeType> {
    const result = await db.$count(Schema.facilities, eq(Schema.facilities.creatorId, userId));

    return tools.Int.nonNegative(result);
  }
}

export const GetFacilityCounterPerUserQuery = new GetFacilityCounterPerUserQueryDrizzle();
