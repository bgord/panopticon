import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export type ListFacilityLocationsResult = {
  facility: Facilities.VO.FacilitySnapshot;
  locations: ReadonlyArray<Facilities.VO.LocationSnapshot>;
};

export interface ListFacilityLocations {
  execute(
    userId: Auth.VO.UserIdType,
    facilityId: Facilities.VO.FacilityIdType,
  ): Promise<ListFacilityLocationsResult | null>;
}
