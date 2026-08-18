import * as bg from "@bgord/bun";

class LocationMotionAlarmPresentError extends Error {}

type LocationMotionAlarmPresentConfigType = { hasActiveAlarms: boolean };

class LocationMotionAlarmPresentFactory extends bg.Invariant<LocationMotionAlarmPresentConfigType> {
  passes(config: LocationMotionAlarmPresentConfigType) {
    return !config.hasActiveAlarms;
  }

  // Stryker disable next-line StringLiteral
  message = "location.motion.alarm.present";
  error = LocationMotionAlarmPresentError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationMotionAlarmPresent = new LocationMotionAlarmPresentFactory();
