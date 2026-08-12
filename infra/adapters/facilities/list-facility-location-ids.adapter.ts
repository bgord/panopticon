import { eq } from "drizzle-orm";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListFacilityLocationIdsQueryDrizzle implements Facilities.Queries.ListFacilityLocationIds {
  async execute(
    facilityId: Facilities.VO.FacilityIdType,
  ): Promise<ReadonlyArray<Facilities.VO.LocationIdType>> {
    const locations = await db
      .select({ id: Schema.locations.id })
      .from(Schema.locations)
      .where(eq(Schema.locations.facilityId, facilityId));

    return locations.map((location) => location.id);
  }
}

export const ListFacilityLocationIdsQuery = new ListFacilityLocationIdsQueryDrizzle();
