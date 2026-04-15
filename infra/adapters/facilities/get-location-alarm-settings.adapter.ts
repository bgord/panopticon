import * as tools from "@bgord/tools";
import { eq } from "drizzle-orm";
import * as v from "valibot";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetLocationAlarmSettingsQueryDrizzle implements Facilities.Queries.GetLocationAlarmSettings {
  async execute(
    locationId: Facilities.VO.LocationIdType,
  ): Promise<Facilities.VO.LocationAlarmSettingsSnapshot | null> {
    const result = await db
      .select()
      .from(Schema.locationAlarmSettings)
      .where(eq(Schema.locationAlarmSettings.locationId, locationId))
      .limit(1);

    if (!result[0]) return null;

    return {
      id: v.parse(Facilities.VO.LocationAlarmSettingsId, result[0].id),
      revision: v.parse(tools.RevisionValue, result[0].revision),
      facilityId: v.parse(Facilities.VO.FacilityId, result[0].facilityId),
      locationId: v.parse(Facilities.VO.LocationId, result[0].locationId),
      ownerId: result[0].ownerId,
      motionAlarmSimilarityThreshold: v.parse(
        Facilities.VO.MotionDetectionSimilarity,
        result[0].motionAlarmSimilarityThreshold,
      ),
      motionAlarmEscalationThreshold: v.parse(tools.DurationMs, result[0].motionAlarmEscalationThreshold),
      updatedAt: v.parse(tools.TimestampValue, result[0].updatedAt),
    };
  }
}

export const GetLocationAlarmSettingsQuery = new GetLocationAlarmSettingsQueryDrizzle();
