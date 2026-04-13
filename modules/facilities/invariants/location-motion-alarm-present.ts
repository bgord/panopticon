import * as bg from "@bgord/bun";

// Stryker disable all
class LocationMotionAlarmPresentError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationMotionAlarmPresentError.prototype);
  }
}
// Stryker restore all

type LocationMotionAlarmPresentConfigType = { hasActiveAlarms: boolean };

class LocationMotionAlarmPresentFactory extends bg.Invariant<LocationMotionAlarmPresentConfigType> {
  passes(config: LocationMotionAlarmPresentConfigType) {
    return !config.hasActiveAlarms;
  }

  // Stryker disable all
  message = "location.motion.alarm.present";
  // Stryker restore all
  error = LocationMotionAlarmPresentError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationMotionAlarmPresent = new LocationMotionAlarmPresentFactory();
