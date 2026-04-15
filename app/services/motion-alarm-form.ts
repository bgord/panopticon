import {
  MotionAlarmSimilarityThresholdDefaultValue,
  MotionAlarmSimilarityThresholdMax,
  MotionAlarmSimilarityThresholdMin,
} from "../../modules/facilities/value-objects/motion-alarm-similarity-threshold-validation";

export const Form = {
  motionAlarmSimilarityThreshold: {
    pattern: { min: MotionAlarmSimilarityThresholdMin, max: MotionAlarmSimilarityThresholdMax },
    field: {
      name: "motionAlarmSimilarityThreshold",
      defaultValue: MotionAlarmSimilarityThresholdDefaultValue,
    },
  },
};
