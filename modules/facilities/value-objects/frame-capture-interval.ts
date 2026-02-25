import * as z from "zod/v4";
import { FrameCaptureIntervalMax, FrameCaptureIntervalMin } from "./frame-capture-interval.validation";

const FrameCaptureIntervalErrors = { min_max: "frame.capture.interval.min.max" };

export const FrameCaptureInterval = z
  .int(FrameCaptureIntervalErrors.min_max)
  .gte(FrameCaptureIntervalMin, FrameCaptureIntervalErrors.min_max)
  .lte(FrameCaptureIntervalMax, FrameCaptureIntervalErrors.min_max)
  .brand("FrameCaptureInterval");
