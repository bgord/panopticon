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

type LocationFrameRetentionDurationHasChangedConfigType = {
  current?: Facilities.VO.FrameRetentionDurationDaysType;
  incoming: Facilities.VO.FrameRetentionDurationDaysType;
};

class LocationFrameRetentionDurationHasChangedFactory extends bg.Invariant<LocationFrameRetentionDurationHasChangedConfigType> {
  passes(config: LocationFrameRetentionDurationHasChangedConfigType) {
    return config.current !== config.incoming;
  }

  // Stryker disable next-line StringLiteral
  message = "location.frame.retention.duration.has.changed";
  error = LocationsFrameRetentionDurationHasChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationFrameRetentionDurationHasChanged = new LocationFrameRetentionDurationHasChangedFactory();
