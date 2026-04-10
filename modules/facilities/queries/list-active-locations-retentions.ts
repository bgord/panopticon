import type * as Facilities from "+facilities";

export interface ListActiveLocationsRetentions {
  execute(): Promise<
    ReadonlyArray<{
      id: Facilities.VO.LocationIdType;
      frameRetentionDurationDays: Facilities.VO.FrameRetentionDurationDaysType;
    }>
  >;
}
