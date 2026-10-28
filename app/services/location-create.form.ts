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
import {
  LocationNameMax,
  LocationNameMin,
} from "../../modules/facilities/value-objects/location-name.validation";

export const Form = {
  locationName: { pattern: { min: LocationNameMin, max: LocationNameMax }, field: { name: "locationName" } },

  frameCaptureIntervalMinutes: {
    pattern: { min: FrameCaptureIntervalMinutesMin, max: FrameCaptureIntervalMinutesMax },
    field: { name: "frameCaptureIntervalMinutes", defaultValue: FrameCaptureIntervalMinutesDefaultValue },
  },

  frameRetentionDurationDays: {
    pattern: { min: FrameRetentionDurationDaysMin, max: FrameRetentionDurationDaysMax },
    field: { name: "frameRetentionDurationDays", defaultValue: FrameRetentionDurationDaysDefaultValue },
  },
};
