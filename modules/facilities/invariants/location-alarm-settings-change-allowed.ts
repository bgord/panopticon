import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

class LocationAlarmSettingsChangeAllowedError extends Error {}

type LocationAlarmSettingsChangeAllowedConfigType = {
  locationAlarmSettings: { ownerId: Auth.VO.UserIdType } | undefined;
  requesterId: Auth.VO.UserIdType;
};
type LocationAlarmSettingsChangeAllowedPassedConfigType = {
  locationAlarmSettings: { ownerId: Auth.VO.UserIdType };
  requesterId: Auth.VO.UserIdType;
};

class LocationAlarmSettingsChangeAllowedFactory extends bg.Invariant<
  LocationAlarmSettingsChangeAllowedConfigType,
  LocationAlarmSettingsChangeAllowedPassedConfigType
> {
  passes(config: LocationAlarmSettingsChangeAllowedConfigType) {
    return config.locationAlarmSettings?.ownerId === config.requesterId;
  }

  // Stryker disable next-line StringLiteral
  message = "location.alarm.settings.change.allowed.error";
  error = LocationAlarmSettingsChangeAllowedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationAlarmSettingsChangeAllowed = new LocationAlarmSettingsChangeAllowedFactory();
