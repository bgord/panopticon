import * as v from "valibot";
import {
  MotionAlarmSimilarityThresholdMax,
  MotionAlarmSimilarityThresholdMin,
} from "./motion-alarm-similarity-threshold-validation";

export const MotionDetectionSimilarityErrors = { MinMax: "motion.detection.similarity.min.max" };

export const MotionDetectionSimilarity = v.pipe(
  v.number(MotionDetectionSimilarityErrors.MinMax),
  v.integer(MotionDetectionSimilarityErrors.MinMax),
  v.minValue(MotionAlarmSimilarityThresholdMin, MotionDetectionSimilarityErrors.MinMax),
  v.maxValue(MotionAlarmSimilarityThresholdMax, MotionDetectionSimilarityErrors.MinMax),
  // Stryker disable next-line StringLiteral
  v.brand("MotionDetectionSimilarity"),
);

export type MotionDetectionSimilarityType = v.InferOutput<typeof MotionDetectionSimilarity>;
