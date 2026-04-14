import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export interface GetLocationOwner {
  execute(locationId: Facilities.VO.LocationIdType): Promise<Auth.VO.UserIdType | null>;
}
