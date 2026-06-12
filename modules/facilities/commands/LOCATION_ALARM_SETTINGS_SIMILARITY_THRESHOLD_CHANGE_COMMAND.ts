import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";
import { LocationAlarmSettingsId } from "../value-objects/location-alarm-settings-id";
import { LocationId } from "../value-objects/location-id";
import { MotionDetectionSimilarity } from "../value-objects/motion-detection-similarity";

export const LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGE_COMMAND =
  // Stryker disable next-line StringLiteral
  "LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGE_COMMAND";

export const LocationAlarmSettingsSimilarityThresholdChangeCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    locationAlarmSettingsId: LocationAlarmSettingsId,
    facilityId: FacilityId,
    locationId: LocationId,
    requesterId: Auth.VO.UserId,
    motionAlarmSimilarityThreshold: MotionDetectionSimilarity,
  }),
});

export type LocationAlarmSettingsSimilarityThresholdChangeCommandType = v.InferOutput<
  typeof LocationAlarmSettingsSimilarityThresholdChangeCommand
>;
