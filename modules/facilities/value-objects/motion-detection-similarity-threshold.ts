import * as v from "valibot";

export const MotionDetectionSimilarityThresholdErrors = {
  MinMax: "motion.detection.similarity.threshold.min.max",
};

export const MotionDetectionSimilarityThreshold = v.pipe(
  v.number(MotionDetectionSimilarityThresholdErrors.MinMax),
  v.integer(MotionDetectionSimilarityThresholdErrors.MinMax),
  v.minValue(1, MotionDetectionSimilarityThresholdErrors.MinMax),
  v.maxValue(99, MotionDetectionSimilarityThresholdErrors.MinMax),
  // Stryker disable next-line StringLiteral
  v.brand("MotionDetectionSimilarityThreshold"),
);

export type MotionDetectionSimilarityThresholdType = v.InferOutput<typeof MotionDetectionSimilarityThreshold>;
