import type * as Facilities from "+facilities";

export interface LocationDeleter {
  execute(locationId: Facilities.VO.LocationIdType): Promise<void>;
}
