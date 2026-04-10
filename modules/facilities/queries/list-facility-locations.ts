import type * as Facilities from "+facilities";

export interface ListFacilityLocations {
  execute(facilityId: Facilities.VO.FacilityIdType): Promise<ReadonlyArray<Facilities.VO.LocationSnapshot>>;
}
