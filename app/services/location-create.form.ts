import {
  FrameCaptureIntervalMinutesDefaultValue,
  FrameCaptureIntervalMinutesMax,
  FrameCaptureIntervalMinutesMin,
} from "../../modules/facilities/value-objects/frame-capture-interval-minutes.validation";
import {
  FrameRetentionDurationDaysDefaultValue,
  FrameRetentionDurationDaysMax,
  FrameRetentionDurationDaysMin,
} from "../../modules/facilities/value-objects/frame-retention-duration.validation";

export const Form = {
  locationName: { pattern: { min: 3, max: 64 }, field: { name: "locationName" } },

  frameCaptureIntervalMinutes: {
    pattern: { min: FrameCaptureIntervalMinutesMin, max: FrameCaptureIntervalMinutesMax },
    field: { name: "frameCaptureIntervalMinutes", defaultValue: FrameCaptureIntervalMinutesDefaultValue },
  },

  frameRetentionDurationDays: {
    pattern: { min: FrameRetentionDurationDaysMin, max: FrameRetentionDurationDaysMax },
    field: { name: "frameRetentionDurationDays", defaultValue: FrameRetentionDurationDaysDefaultValue },
  },
};
