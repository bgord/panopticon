import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export interface ListLocationMotionAlarms {
  execute(
    locationId: Facilities.VO.LocationIdType,
    creatorId: Auth.VO.UserIdType,
  ): Promise<ReadonlyArray<Facilities.VO.MotionAlarmSnapshot>>;
}
