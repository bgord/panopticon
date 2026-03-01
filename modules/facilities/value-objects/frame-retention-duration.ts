import * as z from "zod/v4";
import {
  FrameRetentionDurationDaysMax,
  FrameRetentionDurationDaysMin,
} from "./frame-retention-duration.validation";

export const FrameRetentionDurationDaysErrors = { MinMax: "frame.retention.duration.days.min.max" };

export const FrameRetentionDurationDays = z
  .int(FrameRetentionDurationDaysErrors.MinMax)
  .gte(FrameRetentionDurationDaysMin, FrameRetentionDurationDaysErrors.MinMax)
  .lte(FrameRetentionDurationDaysMax, FrameRetentionDurationDaysErrors.MinMax)
  .brand("FrameRetentionDurationDays");

export type FrameRetentionDurationDaysType = z.infer<typeof FrameRetentionDurationDays>;
