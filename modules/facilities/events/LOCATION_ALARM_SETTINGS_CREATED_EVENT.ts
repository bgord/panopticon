import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";
import * as VO from "+facilities/value-objects";

export const LOCATION_ALARM_SETTINGS_CREATED_EVENT = "LOCATION_ALARM_SETTINGS_CREATED_EVENT";

export const LocationAlarmSettingsCreatedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_ALARM_SETTINGS_CREATED_EVENT),
  payload: v.object({
    locationAlarmSettingsId: VO.LocationAlarmSettingsId,
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    ownerId: Auth.VO.UserId,
    motionAlarmSimilarityThreshold: Facilities.VO.MotionDetectionSimilarity,
    motionAlarmEscalationThreshold: tools.DurationMs,
  }),
});

export type LocationAlarmSettingsCreatedEventType = v.InferOutput<typeof LocationAlarmSettingsCreatedEvent>;
