import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";

// Stryker disable all
export const MOTION_ALARM_RAISE_COMMAND = "MOTION_ALARM_RAISE_COMMAND";
// Stryker restore all

export const MotionAlarmRaiseCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(MOTION_ALARM_RAISE_COMMAND),
  payload: v.object({
    motionAlarmId: Facilities.VO.MotionAlarmId,
    facilityId: Facilities.VO.FacilityId,
    locationId: Facilities.VO.LocationId,
    ownerId: Auth.VO.UserId,
    triggers: v.strictTuple([tools.ObjectKey, tools.ObjectKey]),
    similarity: Facilities.VO.MotionDetectionSimilarity,
    motionAlarmSimilarityThreshold: Facilities.VO.MotionDetectionSimilarity,
    motionAlarmEscalationThreshold: tools.DurationMs,
    detector: Facilities.VO.MotionDetectorName,
  }),
});

export type MotionAlarmRaiseCommandType = v.InferOutput<typeof MotionAlarmRaiseCommand>;
