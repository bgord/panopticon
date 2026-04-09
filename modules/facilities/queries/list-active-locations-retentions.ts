import type * as VO from "+facilities/value-objects";

export interface ListActiveLocationsRetentions {
  execute(): Promise<
    ReadonlyArray<{ id: VO.LocationIdType; frameRetentionDurationDays: VO.FrameRetentionDurationDaysType }>
  >;
}
