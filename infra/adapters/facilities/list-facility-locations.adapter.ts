import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListFacilityLocationsDrizzle implements Facilities.Queries.ListFacilityLocations {
  async execute(
    userId: Auth.VO.UserIdType,
    facilityId: Facilities.VO.FacilityIdType,
  ): Promise<ReadonlyArray<Facilities.VO.LocationSnapshot>> {
    const locations = await db
      .select()
      .from(Schema.locations)
      .where(and(eq(Schema.locations.facilityId, facilityId), eq(Schema.locations.creatorId, userId)));

    return locations.map((location) => ({
      ...location,
      id: v.parse(Facilities.VO.LocationId, location.id),
      facilityId: v.parse(Facilities.VO.FacilityId, location.facilityId),
      name: v.parse(Facilities.VO.LocationName, location.name),
      status: location.status as Facilities.VO.LocationStatusEnum,
      ingestionKeyHash: v.parse(bg.HashValue, location.ingestionKeyHash),
      createdAt: v.parse(tools.TimestampValue, location.createdAt),
      frameCaptureIntervalMinutes: location.frameCaptureIntervalMinutes
        ? v.parse(Facilities.VO.FrameCaptureIntervalMinutes, location.frameCaptureIntervalMinutes)
        : null,
      frameRetentionDurationDays: location.frameRetentionDurationDays
        ? v.parse(Facilities.VO.FrameRetentionDurationDays, location.frameRetentionDurationDays)
        : null,
      lastFrameCapturedAt: location.lastFrameCapturedAt
        ? v.parse(tools.TimestampValue, location.lastFrameCapturedAt)
        : null,
    }));
  }
}

export const ListFacilityLocations = new ListFacilityLocationsDrizzle();
