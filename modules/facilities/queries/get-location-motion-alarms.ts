import type * as Facilities from "+facilities";
import * as Auth from "+auth";

export interface GetLocationMotionAlarms {
  execute(
    locationId: Facilities.VO.LocationIdType,
    creatorId: Auth.VO.UserIdType,
  ): Promise<ReadonlyArray<Facilities.VO.MotionAlarmSnapshot>>;
}
