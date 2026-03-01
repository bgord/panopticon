import * as bg from "@bgord/bun";
import type * as VO from "+facilities/value-objects";

// Stryker disable all
class LocationsFrameCaptureIntervalHasChangedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsFrameCaptureIntervalHasChangedError.prototype);
  }
}
// Stryker restore all

type LocationFrameCaptureIntervalhasChangedConfigType = {
  current?: VO.FrameCaptureIntervalMinutesType;
  incoming: VO.FrameCaptureIntervalMinutesType;
};

class LocationFrameCaptureIntervalHasChangedFactory extends bg.Invariant<LocationFrameCaptureIntervalhasChangedConfigType> {
  passes(config: LocationFrameCaptureIntervalhasChangedConfigType) {
    console.log(config);
    return config.current !== config.incoming;
  }

  // Stryker disable all
  message = "location.frame.capture.interval.has.changed";
  // Stryker restore all
  error = LocationsFrameCaptureIntervalHasChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationFrameCaptureIntervalHasChanged = new LocationFrameCaptureIntervalHasChangedFactory();
