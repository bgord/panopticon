import { desc, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListFacilitiesForUserQueryDrizzle implements Facilities.Queries.ListFacilitiesForUser {
  async execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<Facilities.VO.FacilitySnapshot>> {
    return db
      .select()
      .from(Schema.facilities)
      .where(eq(Schema.facilities.creatorId, userId))
      .orderBy(desc(Schema.facilities.createdAt));
  }
}

export const ListFacilitiesForUserQuery = new ListFacilitiesForUserQueryDrizzle();
