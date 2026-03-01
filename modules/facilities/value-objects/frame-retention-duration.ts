import * as z from "zod/v4";
import { FrameRetentionDurationMax, FrameRetentionDurationMin } from "./frame-retention-duration.validation";

export const FrameRetentionDurationErrors = { MinMax: "frame.retention.duration.min.max" };

export const FrameRetentionDuration = z
  .int(FrameRetentionDurationErrors.MinMax)
  .gte(FrameRetentionDurationMin, FrameRetentionDurationErrors.MinMax)
  .lte(FrameRetentionDurationMax, FrameRetentionDurationErrors.MinMax)
  .brand("FrameRetentionDuration");

export type FrameRetentionDurationType = z.infer<typeof FrameRetentionDuration>;
