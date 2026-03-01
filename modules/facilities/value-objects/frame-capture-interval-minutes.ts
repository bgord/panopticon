import * as z from "zod/v4";
import {
  FrameCaptureIntervalMinutesMax,
  FrameCaptureIntervalMinutesMin,
} from "./frame-capture-interval-minutes.validation";

export const FrameCaptureIntervalMinutesErrors = { MinMax: "frame.capture.interval.minutes.min.max" };

export const FrameCaptureIntervalMinutes = z
  .int(FrameCaptureIntervalMinutesErrors.MinMax)
  .gte(FrameCaptureIntervalMinutesMin, FrameCaptureIntervalMinutesErrors.MinMax)
  .lte(FrameCaptureIntervalMinutesMax, FrameCaptureIntervalMinutesErrors.MinMax)
  .brand("FrameCaptureIntervalMinutes");

export type FrameCaptureIntervalMinutesType = z.infer<typeof FrameCaptureIntervalMinutes>;
