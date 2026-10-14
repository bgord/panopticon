import * as bg from "@bgord/bun";

class LocationExistsError extends Error {}

type LocationExistsConfigType = { location: object | undefined };
type LocationExistsPassedConfigType = { location: object };

class LocationExistsFactory extends bg.Invariant<LocationExistsConfigType, LocationExistsPassedConfigType> {
  passes(config: LocationExistsConfigType) {
    return config.location !== undefined;
  }

  // Stryker disable next-line StringLiteral
  message = "location.exists";
  error = LocationExistsError;
  kind = bg.InvariantFailureKind.not_found;
}

export const LocationExists = new LocationExistsFactory();
