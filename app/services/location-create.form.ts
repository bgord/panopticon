import {
  FrameCaptureIntervalMinutesDefaultValue,
  FrameCaptureIntervalMinutesMax,
  FrameCaptureIntervalMinutesMin,
} from "../../modules/facilities/value-objects/frame-capture-interval-minutes.validation";

export const Form = {
  locationName: { pattern: { min: 3, max: 64 }, field: { name: "locationName" } },

  frameCaptureIntervalMinutes: {
    pattern: { min: FrameCaptureIntervalMinutesMax, max: FrameCaptureIntervalMinutesMin },
    field: { name: "frameCaptureIntervalMinutes", defaultValue: FrameCaptureIntervalMinutesDefaultValue },
  },
};
