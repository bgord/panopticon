import type * as VO from "+facilities/value-objects";

export interface ListFacilityLocationIds {
  execute(facilityId: VO.FacilityIdType): Promise<ReadonlyArray<VO.LocationIdType>>;
}
