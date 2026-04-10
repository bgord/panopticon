import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListFacilityLocationsQueryDrizzle implements Facilities.Queries.ListFacilityLocations {
  async execute(
    userId: Auth.VO.UserIdType,
    facilityId: Facilities.VO.FacilityIdType,
  ): Promise<Facilities.Queries.ListFacilityLocationsResult | null> {
    const facilities = await db
      .select()
      .from(Schema.facilities)
      .where(and(eq(Schema.facilities.id, facilityId), eq(Schema.facilities.creatorId, userId)))
      .limit(1);

    if (!facilities[0]) return null;

    const locations = await db
      .select()
      .from(Schema.locations)
      .where(and(eq(Schema.locations.facilityId, facilityId), eq(Schema.locations.creatorId, userId)));

    return {
      facility: {
        id: v.parse(Facilities.VO.FacilityId, facilities[0].id),
        revision: facilities[0].revision,
        name: v.parse(Facilities.VO.FacilityName, facilities[0].name),
        creatorId: facilities[0].creatorId,
        createdAt: v.parse(tools.TimestampValue, facilities[0].createdAt),
        status: facilities[0].status as Facilities.VO.FacilityStatusEnum,
      },
      locations: locations.map((location) => ({
        id: v.parse(Facilities.VO.LocationId, location.id),
        revision: location.revision,
        creatorId: location.creatorId,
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
      })),
    };
  }
}

export const ListFacilityLocationsQuery = new ListFacilityLocationsQueryDrizzle();
