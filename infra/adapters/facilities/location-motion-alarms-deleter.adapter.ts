import { eq } from "drizzle-orm";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class LocationMotionAlarmsDeleterDrizzle implements Facilities.Ports.LocationMotionAlarmsDeleter {
  async execute(locationId: Facilities.VO.LocationIdType): Promise<void> {
    await db.delete(Schema.motionAlarms).where(eq(Schema.motionAlarms.locationId, locationId));
  }
}

export const LocationMotionAlarmsDeleter = new LocationMotionAlarmsDeleterDrizzle();
