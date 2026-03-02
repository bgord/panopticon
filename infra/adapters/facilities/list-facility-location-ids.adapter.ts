import type * as Facilities from "+facilities";

class ListFacilityLocationIdsDrizzle implements Facilities.Queries.ListFacilityLocationIds {
  async execute(
    _facilityId: Facilities.VO.FacilityIdType,
  ): Promise<ReadonlyArray<Facilities.VO.LocationIdType>> {
    return [];
  }
}

export const ListFacilityLocationIds = new ListFacilityLocationIdsDrizzle();
