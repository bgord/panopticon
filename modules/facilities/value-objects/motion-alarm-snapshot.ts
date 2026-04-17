import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export type MotionAlarmSnapshot = {
  id: Facilities.VO.MotionAlarmIdType;
  locationId: Facilities.VO.LocationIdType;
  facilityId: Facilities.VO.FacilityIdType;
  ownerId: Auth.VO.UserIdType;
  triggerFirst: tools.ObjectKeyType;
  triggerSecond: tools.ObjectKeyType;
  similarity: Facilities.VO.MotionDetectionSimilarityType;
  motionAlarmSimilarityThreshold: Facilities.VO.MotionDetectionSimilarityType;
  revision: tools.RevisionValueType;
  status: Facilities.VO.MotionAlarmStatusEnum;
  raisedAt: tools.TimestampValueType;
  detector: Facilities.VO.MotionDetectorNameType;
};
