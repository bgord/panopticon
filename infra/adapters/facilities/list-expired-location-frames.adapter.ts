import type * as tools from "@bgord/tools";
import { and, eq, lte, notInArray } from "drizzle-orm";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListExpiredLocationFramesQueryDrizzle implements Facilities.Queries.ListExpiredLocationFrames {
  async execute(
    locationId: Facilities.VO.LocationIdType,
    cutoff: tools.TimestampValueType,
    limit: tools.IntegerPositiveType,
  ): Promise<Array<tools.ObjectKeyType>> {
    const raisedAlarms = await db
      .select({
        triggerFirst: Schema.motionAlarms.triggerFirst,
        triggerSecond: Schema.motionAlarms.triggerSecond,
      })
      .from(Schema.motionAlarms)
      .where(
        and(
          eq(Schema.motionAlarms.locationId, locationId),
          eq(Schema.motionAlarms.status, Facilities.VO.MotionAlarmStatusEnum.raised),
        ),
      );

    const protectedKeys = raisedAlarms.flatMap((alarm) => [alarm.triggerFirst, alarm.triggerSecond]);

    const frames = await db
      .select({ key: Schema.locationFrames.key })
      .from(Schema.locationFrames)
      .where(
        and(
          eq(Schema.locationFrames.locationId, locationId),
          lte(Schema.locationFrames.capturedAt, cutoff),
          protectedKeys.length > 0 ? notInArray(Schema.locationFrames.key, protectedKeys) : undefined,
        ),
      )
      .limit(limit);

    return frames.map((frame) => frame.key);
  }
}

export const ListExpiredLocationFramesQuery = new ListExpiredLocationFramesQueryDrizzle();
