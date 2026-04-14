import type * as Facilities from "+facilities";

export interface LocationFramesDeleter {
  execute(locationId: Facilities.VO.LocationIdType): Promise<void>;
}
