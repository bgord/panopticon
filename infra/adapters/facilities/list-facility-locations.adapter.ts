import { and, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListFacilityLocationsQueryDrizzle implements Facilities.Queries.ListFacilityLocations {
  async execute(
    userId: Auth.VO.UserIdType,
    facilityId: Facilities.VO.FacilityIdType,
  ): Promise<Facilities.Queries.ListFacilityLocationsResult | null> {
    const facilities = await db
      .select()
      .from(Schema.facilities)
      .where(and(eq(Schema.facilities.id, facilityId), eq(Schema.facilities.creatorId, userId)))
      .limit(1);

    if (!facilities[0]) return null;

    const locations = await db
      .select()
      .from(Schema.locations)
      .where(and(eq(Schema.locations.facilityId, facilityId), eq(Schema.locations.creatorId, userId)));

    return { facility: facilities[0], locations };
  }
}

export const ListFacilityLocationsQuery = new ListFacilityLocationsQueryDrizzle();
