import * as tools from "@bgord/tools";
import { desc, eq } from "drizzle-orm";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListFacilitiesForUserQueryDrizzle implements Facilities.Queries.ListFacilitiesForUser {
  async execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<Facilities.VO.FacilitySnapshot>> {
    const result = await db
      .select()
      .from(Schema.facilities)
      .where(eq(Schema.facilities.creatorId, userId))
      .orderBy(desc(Schema.facilities.createdAt));

    return result.map((facility) => ({
      id: v.parse(Facilities.VO.FacilityId, facility.id),
      revision: facility.revision,
      name: v.parse(Facilities.VO.FacilityName, facility.name),
      creatorId: facility.creatorId,
      createdAt: v.parse(tools.TimestampValue, facility.createdAt),
      status: facility.status as Facilities.VO.FacilityStatusEnum,
    }));
  }
}

export const ListFacilitiesForUserQuery = new ListFacilitiesForUserQueryDrizzle();
