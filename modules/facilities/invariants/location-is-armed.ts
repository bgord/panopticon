import * as bg from "@bgord/bun";
import { LocationStatusEnum } from "../value-objects/location-status";

// Stryker disable all
class LocationsIsArmedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsIsArmedError.prototype);
  }
}
// Stryker restore all

type LocationIsArmedConfigType = { status: LocationStatusEnum };

class LocationIsArmedFactory extends bg.Invariant<LocationIsArmedConfigType> {
  passes(config: LocationIsArmedConfigType) {
    return config.status === LocationStatusEnum.armed;
  }

  // Stryker disable next-line StringLiteral
  message = "location.is.armed";
  error = LocationsIsArmedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationIsArmed = new LocationIsArmedFactory();
