import * as v from "valibot";

const MotionDetectorNameError = {
  Type: "motion.detector.name.type",
  Invalid: "motion.detector.name.invalid",
};

// 3 to 64 letters or digits, or underscores allowed
const CHARS_WHITELIST = /^[a-zA-Z0-9_]{3,64}$/;

export const MotionDetectorName = v.pipe(
  v.string(MotionDetectorNameError.Type),
  v.regex(CHARS_WHITELIST, MotionDetectorNameError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("MotionDetectorName"),
);

export type MotionDetectorNameType = v.InferOutput<typeof MotionDetectorName>;
