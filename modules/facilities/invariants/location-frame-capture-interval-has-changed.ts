import * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";

class LocationsFrameCaptureIntervalHasChangedError extends Error {}

type LocationFrameCaptureIntervalHasChangedConfigType = {
  current?: Facilities.VO.FrameCaptureIntervalMinutesType;
  incoming: Facilities.VO.FrameCaptureIntervalMinutesType;
};

class LocationFrameCaptureIntervalHasChangedFactory extends bg.Invariant<LocationFrameCaptureIntervalHasChangedConfigType> {
  passes(config: LocationFrameCaptureIntervalHasChangedConfigType) {
    return config.current !== config.incoming;
  }

  // Stryker disable next-line StringLiteral
  message = "location.frame.capture.interval.has.changed";
  error = LocationsFrameCaptureIntervalHasChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationFrameCaptureIntervalHasChanged = new LocationFrameCaptureIntervalHasChangedFactory();
