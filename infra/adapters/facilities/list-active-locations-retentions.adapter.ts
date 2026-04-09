import type * as Facilities from "+facilities";

class ListActiveLocationsRetentionsQueryDrizzle implements Facilities.Queries.ListActiveLocationsRetentions {
  async execute(): Promise<
    ReadonlyArray<{
      id: Facilities.VO.LocationIdType;
      frameRetentionDurationDays: Facilities.VO.FrameRetentionDurationDaysType;
    }>
  > {
    return [];
  }
}

export const ListActiveLocationsRetentionsQuery = new ListActiveLocationsRetentionsQueryDrizzle();
