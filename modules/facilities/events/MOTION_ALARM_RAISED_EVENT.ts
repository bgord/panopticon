import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const MOTION_ALARM_RAISED_EVENT = "MOTION_ALARM_RAISED_EVENT";

export const MotionAlarmRaisedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(MOTION_ALARM_RAISED_EVENT),
  payload: v.object({
    motionAlarmId: VO.MotionAlarmId,
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    ownerId: Auth.VO.UserId,
    triggers: v.strictTuple([tools.ObjectKey, tools.ObjectKey]),
    similarity: VO.MotionDetectionSimilarity,
    motionAlarmSimilarityThreshold: VO.MotionDetectionSimilarity,
    motionAlarmEscalationThreshold: tools.DurationMs,
    raisedAt: tools.TimestampValue,
  }),
});

export type MotionAlarmRaisedEventType = v.InferOutput<typeof MotionAlarmRaisedEvent>;
