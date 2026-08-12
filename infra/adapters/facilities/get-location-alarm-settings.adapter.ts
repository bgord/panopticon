import { eq } from "drizzle-orm";
import type * as Facilities from "+facilities";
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

    return result[0] ?? null;
  }
}

export const GetLocationAlarmSettingsQuery = new GetLocationAlarmSettingsQueryDrizzle();
