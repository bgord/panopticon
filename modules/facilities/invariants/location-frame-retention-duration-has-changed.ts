import * as bg from "@bgord/bun";
import type * as VO from "+facilities/value-objects";

// Stryker disable all
class LocationsFrameRetentionDurationHasChangedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsFrameRetentionDurationHasChangedError.prototype);
  }
}
// Stryker restore all

type LocationFrameRetentionDurationhasChangedConfigType = {
  current?: VO.FrameRetentionDurationDaysType;
  incoming: VO.FrameRetentionDurationDaysType;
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
