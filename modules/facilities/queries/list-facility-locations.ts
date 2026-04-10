import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export interface ListFacilityLocations {
  execute(
    userId: Auth.VO.UserIdType,
    facilityId: Facilities.VO.FacilityIdType,
  ): Promise<ReadonlyArray<Facilities.VO.LocationSnapshot>>;
}
