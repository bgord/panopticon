import type * as bg from "@bgord/bun";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export type ListLocationFramesLocation = Facilities.VO.LocationSnapshot & {
  actions: { arm: bg.ActionState; disarm: bg.ActionState };
};

export type ListLocationFramesResult = {
  location: ListLocationFramesLocation;
  settings: Facilities.VO.LocationAlarmSettingsSnapshot;
  frames: ReadonlyArray<Facilities.VO.FrameSnapshot>;
};

export interface ListLocationFrames {
  execute(
    userId: Auth.VO.UserIdType,
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
  ): Promise<ListLocationFramesResult | null>;
}
