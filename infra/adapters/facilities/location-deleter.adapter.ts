import { eq } from "drizzle-orm";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class LocationDeleterDrizzle implements Facilities.Ports.LocationDeleter {
  async execute(locationId: Facilities.VO.LocationIdType): Promise<void> {
    await db.delete(Schema.locations).where(eq(Schema.locations.id, locationId));
  }
}

export const LocationDeleter = new LocationDeleterDrizzle();
