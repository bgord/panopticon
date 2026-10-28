import { and, desc, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListLocationMotionAlarmsQueryDrizzle implements Facilities.Queries.ListLocationMotionAlarms {
  async execute(
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    creatorId: Auth.VO.UserIdType,
  ): Promise<ReadonlyArray<Facilities.Queries.LocationMotionAlarmListItem>> {
    const motionAlarms = await db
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

    return motionAlarms.map((motionAlarm) => ({
      ...motionAlarm,
      actions: new Facilities.Services.MotionAlarmActions({ status: motionAlarm.status }).calculate(),
    }));
  }
}

export const ListLocationMotionAlarmsQuery = new ListLocationMotionAlarmsQueryDrizzle();
