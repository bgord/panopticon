import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export type ListLocationFramesResult = {
  location: Facilities.VO.LocationSnapshot;
  frames: ReadonlyArray<Facilities.VO.FrameSnapshot>;
};

export interface ListLocationFrames {
  execute(
    userId: Auth.VO.UserIdType,
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
  ): Promise<ListLocationFramesResult | null>;
}
