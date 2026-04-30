import * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";

// Stryker disable all
class LocationAlarmSettingsSimilarityThresholdHasChangedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationAlarmSettingsSimilarityThresholdHasChangedError.prototype);
  }
}
// Stryker restore all

type LocationAlarmSettingsSimilarityThresholdHasChangedConfigType = {
  current?: Facilities.VO.MotionDetectionSimilarityType;
  incoming: Facilities.VO.MotionDetectionSimilarityType;
};

class LocationAlarmSettingsSimilarityThresholdHasChangedFactory extends bg.Invariant<LocationAlarmSettingsSimilarityThresholdHasChangedConfigType> {
  passes(config: LocationAlarmSettingsSimilarityThresholdHasChangedConfigType) {
    return config.current !== config.incoming;
  }

  // Stryker disable next-line StringLiteral
  message = "location.alarm.settings.similarity.threshold.has.changed";
  error = LocationAlarmSettingsSimilarityThresholdHasChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationAlarmSettingsSimilarityThresholdHasChanged =
  new LocationAlarmSettingsSimilarityThresholdHasChangedFactory();
