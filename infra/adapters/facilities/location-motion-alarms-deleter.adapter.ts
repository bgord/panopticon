import type * as Facilities from "+facilities";

class LocationMotionAlarmsDeleterDrizzle implements Facilities.Ports.LocationMotionAlarmsDeleter {
  async execute(_locationId: Facilities.VO.LocationIdType): Promise<void> {}
}

export const LocationMotionAlarmsDeleter = new LocationMotionAlarmsDeleterDrizzle();
