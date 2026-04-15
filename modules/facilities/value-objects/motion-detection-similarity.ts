import * as v from "valibot";

export const MotionDetectionSimilarityErrors = { MinMax: "motion.detection.similarity.min.max" };

export const MotionDetectionSimilarity = v.pipe(
  v.number(MotionDetectionSimilarityErrors.MinMax),
  v.integer(MotionDetectionSimilarityErrors.MinMax),
  v.minValue(0, MotionDetectionSimilarityErrors.MinMax),
  v.maxValue(100, MotionDetectionSimilarityErrors.MinMax),
  // Stryker disable next-line StringLiteral
  v.brand("MotionDetectionSimilarity"),
);

export type MotionDetectionSimilarityType = v.InferOutput<typeof MotionDetectionSimilarity>;
