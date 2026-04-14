import { eq } from "drizzle-orm";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetLocationOwnerQueryDrizzle implements Facilities.Queries.GetLocationOwner {
  async execute(locationId: Facilities.VO.LocationIdType): Promise<Auth.VO.UserIdType | null> {
    const result = await db
      .select({ creatorId: Schema.locations.creatorId })
      .from(Schema.locations)
      .where(eq(Schema.locations.id, locationId))
      .limit(1);

    return result[0]?.creatorId ?? null;
  }
}

export const GetLocationOwnerQuery = new GetLocationOwnerQueryDrizzle();
