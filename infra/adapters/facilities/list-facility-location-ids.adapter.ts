import type * as Facilities from "+facilities";

class ListFacilityLocationIdsDrizzle implements Facilities.Queries.ListFacilityLocationIds {
  async execute(_facilityId: Facilities.VO.FacilityIdType) {
    return [];
  }
}

export const ListFacilityLocationIds = new ListFacilityLocationIdsDrizzle();
