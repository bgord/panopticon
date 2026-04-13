import type * as Facilities from "+facilities";

class LocationHasActiveMotionAlarmQueryDrizzle implements Facilities.Queries.LocationHasActiveMotionAlarm {
  async execute(_locationId: Facilities.VO.LocationIdType): Promise<boolean> {
    return false;
  }
}

export const LocationHasActiveMotionAlarmQuery = new LocationHasActiveMotionAlarmQueryDrizzle();
