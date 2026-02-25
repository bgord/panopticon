import * as z from "zod/v4";
import { FrameCaptureIntervalMax, FrameCaptureIntervalMin } from "./frame-capture-interval.validation";

export const FrameCaptureIntervalErrors = { MinMax: "frame.capture.interval.min.max" };

export const FrameCaptureInterval = z
  .int(FrameCaptureIntervalErrors.MinMax)
  .gte(FrameCaptureIntervalMin, FrameCaptureIntervalErrors.MinMax)
  .lte(FrameCaptureIntervalMax, FrameCaptureIntervalErrors.MinMax)
  .brand("FrameCaptureInterval");

export type FrameCaptureIntervalType = z.infer<typeof FrameCaptureInterval>;
