import type * as Facilities from "+facilities";

export interface LocationHasActiveMotionAlarm {
  execute(locationId: Facilities.VO.LocationIdType): Promise<boolean>;
}
