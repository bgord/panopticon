import { eq } from "drizzle-orm";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class LocationFramesDeleterDrizzle implements Facilities.Ports.LocationFramesDeleter {
  async execute(locationId: Facilities.VO.LocationIdType): Promise<void> {
    await db.delete(Schema.locationFrames).where(eq(Schema.locationFrames.locationId, locationId));
  }
}

export const LocationFramesDeleter = new LocationFramesDeleterDrizzle();
