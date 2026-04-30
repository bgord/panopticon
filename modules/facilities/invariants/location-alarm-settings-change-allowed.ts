import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

// Stryker disable all
class LocationAlarmSettingsChangeAllowedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationAlarmSettingsChangeAllowedError.prototype);
  }
}
// Stryker restore all

type LocationAlarmSettingsChangeAllowedConfigType = {
  ownerId?: Auth.VO.UserIdType;
  requesterId: Auth.VO.UserIdType;
};

class LocationAlarmSettingsChangeAllowedFactory extends bg.Invariant<LocationAlarmSettingsChangeAllowedConfigType> {
  passes(config: LocationAlarmSettingsChangeAllowedConfigType) {
    return config.ownerId === config.requesterId;
  }

  // Stryker disable next-line StringLiteral
  message = "location.alarm.settings.change.allowed.error";
  error = LocationAlarmSettingsChangeAllowedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationAlarmSettingsChangeAllowed = new LocationAlarmSettingsChangeAllowedFactory();
