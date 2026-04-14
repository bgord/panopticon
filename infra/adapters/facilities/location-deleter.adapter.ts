import type * as Facilities from "+facilities";

class LocationDeleterDrizzle implements Facilities.Ports.LocationDeleter {
  async execute(_locationId: Facilities.VO.LocationIdType): Promise<void> {}
}

export const LocationDeleter = new LocationDeleterDrizzle();
