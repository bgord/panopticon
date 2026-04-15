import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";
import * as VO from "+facilities/value-objects";

export const LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT =
  "LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT";

export const LocationAlarmSettingsSimilarityThresholdChangedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT),
  payload: v.object({
    locationAlarmSettingsId: VO.LocationAlarmSettingsId,
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    ownerId: Auth.VO.UserId,
    motionAlarmSimilarityThreshold: Facilities.VO.MotionDetectionSimilarity,
  }),
});

export type LocationAlarmSettingsSimilarityThresholdChangedEventType = v.InferOutput<
  typeof LocationAlarmSettingsSimilarityThresholdChangedEvent
>;
