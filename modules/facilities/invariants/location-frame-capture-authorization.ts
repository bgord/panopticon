import * as bg from "@bgord/bun";

// Stryker disable all
class LocationsFrameCaptureAuthorizationError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsFrameCaptureAuthorizationError.prototype);
  }
}
// Stryker restore all

type LocationFrameCaptureAuthorizationConfigType = {
  ingestionKeyHash?: bg.Hash;
  requestedIngestionKeyHash: bg.Hash;
};

class LocationFrameCaptureAuthorizationFactory extends bg.Invariant<LocationFrameCaptureAuthorizationConfigType> {
  passes(config: LocationFrameCaptureAuthorizationConfigType) {
    return config.ingestionKeyHash?.matches(config.requestedIngestionKeyHash) ?? false;
  }

  // Stryker disable all
  message = "location.frame.capture.authorization";
  // Stryker restore all
  error = LocationsFrameCaptureAuthorizationError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationFrameCaptureAuthorization = new LocationFrameCaptureAuthorizationFactory();
