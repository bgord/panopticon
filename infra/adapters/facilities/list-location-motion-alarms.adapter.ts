import { and, desc, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListLocationMotionAlarmsQueryDrizzle implements Facilities.Queries.ListLocationMotionAlarms {
  async execute(
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    creatorId: Auth.VO.UserIdType,
  ): Promise<ReadonlyArray<Facilities.VO.MotionAlarmSnapshot>> {
    return db
      .select()
      .from(Schema.motionAlarms)
      .where(
        and(
          eq(Schema.motionAlarms.facilityId, facilityId),
          eq(Schema.motionAlarms.locationId, locationId),
          eq(Schema.motionAlarms.ownerId, creatorId),
        ),
      )
      .orderBy(desc(Schema.motionAlarms.raisedAt));
  }
}

export const ListLocationMotionAlarmsQuery = new ListLocationMotionAlarmsQueryDrizzle();
