import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

// Stryker disable all
class LocationsFrameCaptureIntervalElapsedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsFrameCaptureIntervalElapsedError.prototype);
  }
}
// Stryker restore all

type LocationFrameCaptureIntervalElapsedConfigType = {
  tolerance: tools.Duration;
  lastFrameCapturedAt?: tools.Timestamp;
  timestamp: tools.TimestampValueType;
  frameCaptureIntervalMinutes: Facilities.VO.FrameCaptureIntervalMinutesType;
};

class LocationFrameCaptureIntervalElapsedFactory extends bg.Invariant<LocationFrameCaptureIntervalElapsedConfigType> {
  passes(config: LocationFrameCaptureIntervalElapsedConfigType) {
    if (!config.lastFrameCapturedAt) return true;

    return tools.Timestamp.fromValue(config.timestamp)
      .subtract(tools.Duration.Minutes(config.frameCaptureIntervalMinutes))
      .add(config.tolerance)
      .isAfterOrEqual(config.lastFrameCapturedAt);
  }

  // Stryker disable all
  message = "location.frame.capture.interval.elapsed";
  // Stryker restore all
  error = LocationsFrameCaptureIntervalElapsedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationFrameCaptureIntervalElapsed = new LocationFrameCaptureIntervalElapsedFactory();
