import { and, eq } from "drizzle-orm";
import * as v from "valibot";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListActiveLocationsRetentionsQueryDrizzle implements Facilities.Queries.ListActiveLocationsRetentions {
  async execute(): Promise<
    ReadonlyArray<{
      id: Facilities.VO.LocationIdType;
      frameRetentionDurationDays: Facilities.VO.FrameRetentionDurationDaysType;
    }>
  > {
    const locations = await db
      .select({
        id: Schema.locations.id,
        frameRetentionDurationDays: Schema.locations.frameRetentionDurationDays,
      })
      .from(Schema.locations)
      .where(and(eq(Schema.locations.status, Facilities.VO.FacilityStatusEnum.active)));

    return locations.map((location) => ({
      id: v.parse(Facilities.VO.LocationId, location.id),
      frameRetentionDurationDays: v.parse(
        Facilities.VO.FrameRetentionDurationDays,
        location.frameRetentionDurationDays,
      ),
    }));
  }
}

export const ListActiveLocationsRetentionsQuery = new ListActiveLocationsRetentionsQueryDrizzle();
