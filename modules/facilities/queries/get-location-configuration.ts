import type * as Facilities from "+facilities";

export interface GetLocationConfiguration {
  execute(
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    ingestionKeyHash: Facilities.VO.LocationSnapshot["ingestionKeyHash"],
  ): Promise<Facilities.VO.LocationSnapshot | null>;
}
