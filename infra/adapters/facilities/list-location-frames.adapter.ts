import { and, desc, eq } from "drizzle-orm";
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

    const location = {
      ...locations[0],
      actions: new Facilities.Services.LocationActions({ status: locations[0].status }).calculate(),
    };

    return { location, settings: settings[0], frames };
  }
}

export const ListLocationFramesQuery = new ListLocationFramesQueryDrizzle();
