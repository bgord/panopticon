import * as v from "valibot";
import {
  FrameRetentionDurationDaysMax,
  FrameRetentionDurationDaysMin,
} from "./frame-retention-duration.validation";

export const FrameRetentionDurationDaysErrors = { MinMax: "frame.retention.duration.days.min.max" };

export const FrameRetentionDurationDays = v.pipe(
  v.number(FrameRetentionDurationDaysErrors.MinMax),
  v.integer(FrameRetentionDurationDaysErrors.MinMax),
  v.minValue(FrameRetentionDurationDaysMin, FrameRetentionDurationDaysErrors.MinMax),
  v.maxValue(FrameRetentionDurationDaysMax, FrameRetentionDurationDaysErrors.MinMax),
  // Stryker disable next-line StringLiteral
  v.brand("FrameRetentionDurationDays"),
);

export type FrameRetentionDurationDaysType = v.InferOutput<typeof FrameRetentionDurationDays>;
