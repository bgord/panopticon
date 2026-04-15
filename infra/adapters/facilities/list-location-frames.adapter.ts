import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq } from "drizzle-orm";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListLocationFramesQueryDrizzle implements Facilities.Queries.ListLocationFrames {
  async execute(
    userId: Auth.VO.UserIdType,
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
  ): Promise<Facilities.Queries.ListLocationFramesResult | null> {
    const locations = await db
      .select()
      .from(Schema.locations)
      .where(
        and(
          eq(Schema.locations.id, locationId),
          eq(Schema.locations.facilityId, facilityId),
          eq(Schema.locations.creatorId, userId),
        ),
      )
      .limit(1);

    if (!locations[0]) return null;

    const settings = await db
      .select()
      .from(Schema.locationAlarmSettings)
      .where(
        and(
          eq(Schema.locationAlarmSettings.locationId, locationId),
          eq(Schema.locationAlarmSettings.facilityId, facilityId),
          eq(Schema.locationAlarmSettings.ownerId, userId),
        ),
      )
      .limit(1);

    if (!settings[0]) return null;

    const frames = await db
      .select()
      .from(Schema.locationFrames)
      .where(and(eq(Schema.locationFrames.locationId, locationId)))
      .orderBy(desc(Schema.locationFrames.capturedAt));

    return {
      location: {
        id: v.parse(Facilities.VO.LocationId, locations[0].id),
        revision: locations[0].revision,
        creatorId: locations[0].creatorId,
        facilityId: v.parse(Facilities.VO.FacilityId, locations[0].facilityId),
        name: v.parse(Facilities.VO.LocationName, locations[0].name),
        status: locations[0].status as Facilities.VO.LocationStatusEnum,
        ingestionKeyHash: v.parse(bg.HashValue, locations[0].ingestionKeyHash),
        createdAt: v.parse(tools.TimestampValue, locations[0].createdAt),
        frameCaptureIntervalMinutes: v.parse(
          Facilities.VO.FrameCaptureIntervalMinutes,
          locations[0].frameCaptureIntervalMinutes,
        ),
        frameRetentionDurationDays: v.parse(
          Facilities.VO.FrameRetentionDurationDays,
          locations[0].frameRetentionDurationDays,
        ),
        lastFrameCapturedAt: locations[0].lastFrameCapturedAt
          ? v.parse(tools.TimestampValue, locations[0].lastFrameCapturedAt)
          : null,
      },
      settings: {
        id: v.parse(Facilities.VO.LocationAlarmSettingsId, locations[0].id),
        revision: settings[0].revision,
        facilityId: v.parse(Facilities.VO.FacilityId, settings[0].facilityId),
        locationId: v.parse(Facilities.VO.LocationId, settings[0].locationId),
        ownerId: settings[0].ownerId,
        motionAlarmSimilarityThreshold: v.parse(
          Facilities.VO.MotionDetectionSimilarity,
          settings[0].motionAlarmSimilarityThreshold,
        ),
        motionAlarmEscalationThreshold: v.parse(tools.DurationMs, settings[0].motionAlarmEscalationThreshold),
        updatedAt: v.parse(tools.TimestampValue, settings[0].updatedAt),
      },
      frames: frames.map((frame) => ({
        key: v.parse(tools.ObjectKey, frame.key),
        locationId: v.parse(Facilities.VO.LocationId, frame.locationId),
        facilityId: v.parse(Facilities.VO.FacilityId, frame.facilityId),
        etag: v.parse(bg.HashValue, frame.etag),
        capturedAt: v.parse(tools.TimestampValue, frame.capturedAt),
      })),
    };
  }
}

export const ListLocationFramesQuery = new ListLocationFramesQueryDrizzle();
