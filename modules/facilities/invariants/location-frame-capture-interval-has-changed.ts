import * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";

// Stryker disable all
class LocationsFrameCaptureIntervalHasChangedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsFrameCaptureIntervalHasChangedError.prototype);
  }
}
// Stryker restore all

type LocationFrameCaptureIntervalhasChangedConfigType = {
  current?: Facilities.VO.FrameCaptureIntervalMinutesType;
  incoming: Facilities.VO.FrameCaptureIntervalMinutesType;
};

class LocationFrameCaptureIntervalHasChangedFactory extends bg.Invariant<LocationFrameCaptureIntervalhasChangedConfigType> {
  passes(config: LocationFrameCaptureIntervalhasChangedConfigType) {
    return config.current !== config.incoming;
  }

  // Stryker disable all
  message = "location.frame.capture.interval.has.changed";
  // Stryker restore all
  error = LocationsFrameCaptureIntervalHasChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationFrameCaptureIntervalHasChanged = new LocationFrameCaptureIntervalHasChangedFactory();
