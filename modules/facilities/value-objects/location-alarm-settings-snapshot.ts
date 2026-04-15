import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as Facilities from "+facilities";

export type LocationAlarmSettingsSnapshot = {
  locationAlarmSettingsId: Facilities.VO.LocationAlarmSettingsIdType;
  facilityId: Facilities.VO.FacilityIdType;
  locationId: Facilities.VO.LocationIdType;
  ownerId: Auth.VO.UserIdType;
  motionAlarmSimilarityThreshold: Facilities.VO.MotionDetectionSimilarityType;
  motionAlarmEscalationThreshold: tools.DurationMsType;
};
