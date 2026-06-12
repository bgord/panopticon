import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";
import { LocationId } from "../value-objects/location-id";
import { MotionAlarmId } from "../value-objects/motion-alarm-id";
import { MotionDetectionSimilarity } from "../value-objects/motion-detection-similarity";
import { MotionDetectorName } from "../value-objects/motion-detector-name";

// Stryker disable next-line StringLiteral
export const MOTION_ALARM_RAISE_COMMAND = "MOTION_ALARM_RAISE_COMMAND";

export const MotionAlarmRaiseCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(MOTION_ALARM_RAISE_COMMAND),
  payload: v.object({
    motionAlarmId: MotionAlarmId,
    facilityId: FacilityId,
    locationId: LocationId,
    ownerId: Auth.VO.UserId,
    triggers: v.strictTuple([tools.ObjectKey, tools.ObjectKey]),
    similarity: MotionDetectionSimilarity,
    motionAlarmSimilarityThreshold: MotionDetectionSimilarity,
    motionAlarmEscalationThreshold: tools.DurationMs,
    detector: MotionDetectorName,
  }),
});

export type MotionAlarmRaiseCommandType = v.InferOutput<typeof MotionAlarmRaiseCommand>;
