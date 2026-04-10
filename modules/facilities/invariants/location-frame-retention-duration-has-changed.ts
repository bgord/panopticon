import * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";

// Stryker disable all
class LocationsFrameRetentionDurationHasChangedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsFrameRetentionDurationHasChangedError.prototype);
  }
}
// Stryker restore all

type LocationFrameRetentionDurationhasChangedConfigType = {
  current?: Facilities.VO.FrameRetentionDurationDaysType;
  incoming: Facilities.VO.FrameRetentionDurationDaysType;
};

class LocationFrameRetentionDurationHasChangedFactory extends bg.Invariant<LocationFrameRetentionDurationhasChangedConfigType> {
  passes(config: LocationFrameRetentionDurationhasChangedConfigType) {
    return config.current !== config.incoming;
  }

  // Stryker disable all
  message = "location.frame.retention.duration.has.changed";
  // Stryker restore all
  error = LocationsFrameRetentionDurationHasChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationFrameRetentionDurationHasChanged = new LocationFrameRetentionDurationHasChangedFactory();
