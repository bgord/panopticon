import type * as Facilities from "+facilities";

export interface ListLocationsRetentions {
  execute(): Promise<
    ReadonlyArray<{
      id: Facilities.VO.LocationIdType;
      frameRetentionDurationDays: Facilities.VO.FrameRetentionDurationDaysType;
    }>
  >;
}
