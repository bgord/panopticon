import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export type FacilitySnapshot = {
  id: Facilities.VO.FacilityIdType;
  status: Facilities.VO.FacilityStatusEnum;
  name: Facilities.VO.FacilityNameType;
  createdAt: tools.TimestampValueType;
  creatorId: Auth.VO.UserIdType;
};

export interface FacilityListForUser {
  execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<FacilitySnapshot>>;
}
