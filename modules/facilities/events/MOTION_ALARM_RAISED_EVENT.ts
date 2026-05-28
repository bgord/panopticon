import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const MOTION_ALARM_RAISED_EVENT = "MOTION_ALARM_RAISED_EVENT";

const MotionAlarmRaisedEventV1 = v.object({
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

export const MotionAlarmRaisedEventV2 = v.object({
  ...bg.EventEnvelopeSchema,
  version: v.literal(2),
  name: v.literal(MOTION_ALARM_RAISED_EVENT),
  payload: v.object({ detector: VO.MotionDetectorName, ...MotionAlarmRaisedEventV1.entries.payload.entries }),
});

type MotionAlarmRaisedEventV1Type = v.InferOutput<typeof MotionAlarmRaisedEventV1>;
export type MotionAlarmRaisedEventV2Type = v.InferOutput<typeof MotionAlarmRaisedEventV2>;

export const MotionAlarmRaisedEventEventUpcaster = new bg.EventUpcasterStep<
  MotionAlarmRaisedEventV1Type,
  MotionAlarmRaisedEventV2Type
>({
  fromVersion: 1,
  toVersion: 2,
  // Stryker disable next-line StringLiteral
  upcast: (payload) => ({ ...payload, detector: v.parse(VO.MotionDetectorName, "sharp_v1") }),
});
