import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";

// Stryker disable all
export const LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGE_COMMAND =
  "LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGE_COMMAND";
// Stryker restore all

export const LocationAlarmSettingsSimilarityThresholdChangeCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    locationAlarmSettingsId: Facilities.VO.LocationAlarmSettingsId,
    facilityId: Facilities.VO.FacilityId,
    locationId: Facilities.VO.LocationId,
    requesterId: Auth.VO.UserId,
    motionAlarmSimilarityThreshold: Facilities.VO.MotionDetectionSimilarity,
  }),
});

export type LocationAlarmSettingsSimilarityThresholdChangeCommandType = v.InferOutput<
  typeof LocationAlarmSettingsSimilarityThresholdChangeCommand
>;
