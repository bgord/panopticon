import type * as Auth from "+auth";

export type FacilitySnapshot = {};

export interface FacilityListForUser {
  execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<FacilitySnapshot>>;
}
