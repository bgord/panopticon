import * as v from "valibot";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListLocationsRetentionsQueryDrizzle implements Facilities.Queries.ListLocationsRetentions {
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
      .from(Schema.locations);

    return locations.map((location) => ({
      id: v.parse(Facilities.VO.LocationId, location.id),
      frameRetentionDurationDays: v.parse(
        Facilities.VO.FrameRetentionDurationDays,
        location.frameRetentionDurationDays,
      ),
    }));
  }
}

export const ListLocationsRetentionsQuery = new ListLocationsRetentionsQueryDrizzle();
