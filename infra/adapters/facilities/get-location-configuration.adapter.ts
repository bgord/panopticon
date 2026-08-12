import { and, eq } from "drizzle-orm";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetLocationConfigurationQueryDrizzle implements Facilities.Queries.GetLocationConfiguration {
  async execute(
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    ingestionKeyHash: Facilities.VO.LocationSnapshot["ingestionKeyHash"],
  ): Promise<Facilities.VO.LocationSnapshot | null> {
    const locations = await db
      .select()
      .from(Schema.locations)
      .where(
        and(
          eq(Schema.locations.id, locationId),
          eq(Schema.locations.facilityId, facilityId),
          eq(Schema.locations.ingestionKeyHash, ingestionKeyHash),
        ),
      )
      .limit(1);

    return locations[0] ?? null;
  }
}

export const GetLocationConfigurationQuery = new GetLocationConfigurationQueryDrizzle();
