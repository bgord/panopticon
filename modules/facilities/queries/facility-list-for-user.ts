import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export interface FacilityListForUser {
  execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<Facilities.VO.FacilitySnapshot>>;
}
