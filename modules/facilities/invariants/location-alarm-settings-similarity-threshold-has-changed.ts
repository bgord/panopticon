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
    if (!config.current) return false;
    return config.current !== config.incoming;
  }

  // Stryker disable all
  message = "location.alarm.settings.similarity.threshold.has.changed";
  // Stryker restore all
  error = LocationAlarmSettingsSimilarityThresholdHasChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationAlarmSettingsSimilarityThresholdHasChanged =
  new LocationAlarmSettingsSimilarityThresholdHasChangedFactory();
