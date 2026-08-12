import * as v from "valibot";
import {
  FrameCaptureIntervalMinutesDefaultValue,
  FrameCaptureIntervalMinutesMax,
  FrameCaptureIntervalMinutesMin,
} from "./frame-capture-interval-minutes.validation";

export const FrameCaptureIntervalMinutesErrors = {
  MinMax: "frame.capture.interval.minutes.min.max",
};

export const FrameCaptureIntervalMinutes = v.pipe(
  v.number(FrameCaptureIntervalMinutesErrors.MinMax),
  v.integer(FrameCaptureIntervalMinutesErrors.MinMax),
  v.minValue(FrameCaptureIntervalMinutesMin, FrameCaptureIntervalMinutesErrors.MinMax),
  v.maxValue(FrameCaptureIntervalMinutesMax, FrameCaptureIntervalMinutesErrors.MinMax),
  // Stryker disable next-line StringLiteral
  v.brand("FrameCaptureIntervalMinutes"),
);

export type FrameCaptureIntervalMinutesType = v.InferOutput<typeof FrameCaptureIntervalMinutes>;

export const FrameCaptureIntervalMinutesDefault = v.parse(
  FrameCaptureIntervalMinutes,
  FrameCaptureIntervalMinutesDefaultValue,
);
