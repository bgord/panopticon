import { and, eq, inArray } from "drizzle-orm";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class LocationHasActiveMotionAlarmQueryDrizzle implements Facilities.Queries.LocationHasActiveMotionAlarm {
  async execute(locationId: Facilities.VO.LocationIdType): Promise<boolean> {
    const result = await db
      .select({ id: Schema.motionAlarms.id })
      .from(Schema.motionAlarms)
      .where(
        and(
          eq(Schema.motionAlarms.locationId, locationId),
          inArray(Schema.motionAlarms.status, [
            Facilities.VO.MotionAlarmStatusEnum.raised,
            Facilities.VO.MotionAlarmStatusEnum.escalated,
          ]),
        ),
      )
      .limit(1);

    return result.length > 0;
  }
}

export const LocationHasActiveMotionAlarmQuery = new LocationHasActiveMotionAlarmQueryDrizzle();
