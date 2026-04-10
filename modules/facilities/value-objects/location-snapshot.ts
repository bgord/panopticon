import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export type LocationSnapshot = {
  id: Facilities.VO.LocationIdType;
  revision: tools.RevisionValueType;
  facilityId: Facilities.VO.FacilityIdType;
  creatorId: Auth.VO.UserIdType;
  name: Facilities.VO.LocationNameType;
  status: Facilities.VO.LocationStatusEnum;
  ingestionKeyHash: bg.HashValueType;
  createdAt: tools.TimestampValueType;
  frameCaptureIntervalMinutes: Facilities.VO.FrameCaptureIntervalMinutesType | null;
  frameRetentionDurationDays: Facilities.VO.FrameRetentionDurationDaysType | null;
  lastFrameCapturedAt: tools.TimestampValueType | null;
};
