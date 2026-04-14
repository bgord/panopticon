import type * as Facilities from "+facilities";

export interface LocationMotionAlarmsDeleter {
  execute(locationId: Facilities.VO.LocationIdType): Promise<void>;
}
