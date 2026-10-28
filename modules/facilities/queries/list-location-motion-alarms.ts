import type * as bg from "@bgord/bun";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export type LocationMotionAlarmListItem = Facilities.VO.MotionAlarmSnapshot & {
  actions: { resolve: bg.ActionState; dismiss: bg.ActionState };
};

export interface ListLocationMotionAlarms {
  execute(
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    creatorId: Auth.VO.UserIdType,
  ): Promise<ReadonlyArray<LocationMotionAlarmListItem>>;
}
