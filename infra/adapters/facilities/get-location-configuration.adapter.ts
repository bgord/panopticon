import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import * as v from "valibot";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetLocationConfigurationQueryDrizzle implements Facilities.Queries.GetLocationConfiguration {
  async execute(
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    ingestionKeyHash: Facilities.VO.LocationSnapshot["ingestionKeyHash"],
  ): Promise<Facilities.VO.LocationSnapshot | null> {
    const locations = await db
      .select()
      .from(Schema.locations)
      .where(
        and(
          eq(Schema.locations.id, locationId),
          eq(Schema.locations.facilityId, facilityId),
          eq(Schema.locations.ingestionKeyHash, ingestionKeyHash),
        ),
      )
      .limit(1);

    if (!locations[0]) return null;

    return {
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
    };
  }
}

export const GetLocationConfigurationQuery = new GetLocationConfigurationQueryDrizzle();
