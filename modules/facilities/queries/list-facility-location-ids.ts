import type * as Facilities from "+facilities";

export interface ListFacilityLocationIds {
  execute(facilityId: Facilities.VO.FacilityIdType): Promise<ReadonlyArray<Facilities.VO.LocationIdType>>;
}
