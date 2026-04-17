import * as tools from "@bgord/tools";
import { and, desc, eq } from "drizzle-orm";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListLocationMotionAlarmsQueryDrizzle implements Facilities.Queries.ListLocationMotionAlarms {
  async execute(
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    creatorId: Auth.VO.UserIdType,
  ): Promise<ReadonlyArray<Facilities.VO.MotionAlarmSnapshot>> {
    const result = await db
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

    return result.map((motionAlarm) => ({
      id: v.parse(Facilities.VO.MotionAlarmId, motionAlarm.id),
      locationId: v.parse(Facilities.VO.LocationId, motionAlarm.locationId),
      facilityId: v.parse(Facilities.VO.FacilityId, motionAlarm.facilityId),
      ownerId: motionAlarm.ownerId,
      status: motionAlarm.status as Facilities.VO.MotionAlarmStatusEnum,
      revision: motionAlarm.revision,
      triggerFirst: v.parse(tools.ObjectKey, motionAlarm.triggerFirst),
      triggerSecond: v.parse(tools.ObjectKey, motionAlarm.triggerSecond),
      similarity: v.parse(Facilities.VO.MotionDetectionSimilarity, motionAlarm.similarity),
      motionAlarmSimilarityThreshold: v.parse(
        Facilities.VO.MotionDetectionSimilarity,
        motionAlarm.motionAlarmSimilarityThreshold,
      ),
      raisedAt: v.parse(tools.TimestampValue, motionAlarm.raisedAt),
      detector: v.parse(Facilities.VO.MotionDetectorName, motionAlarm.detector),
    }));
  }
}

export const ListLocationMotionAlarmsQuery = new ListLocationMotionAlarmsQueryDrizzle();
