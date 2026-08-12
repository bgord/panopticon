import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListLocationsRetentionsQueryDrizzle implements Facilities.Queries.ListLocationsRetentions {
  async execute(): Promise<
    ReadonlyArray<{
      id: Facilities.VO.LocationIdType;
      frameRetentionDurationDays: Facilities.VO.FrameRetentionDurationDaysType;
    }>
  > {
    return db
      .select({
        id: Schema.locations.id,
        frameRetentionDurationDays: Schema.locations.frameRetentionDurationDays,
      })
      .from(Schema.locations);
  }
}

export const ListLocationsRetentionsQuery = new ListLocationsRetentionsQueryDrizzle();
