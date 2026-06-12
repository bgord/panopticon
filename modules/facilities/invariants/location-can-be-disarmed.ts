import * as bg from "@bgord/bun";
import { LocationStatusEnum } from "../value-objects/location-status";

// Stryker disable all
class LocationsCanBeDisarmedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsCanBeDisarmedError.prototype);
  }
}
// Stryker restore all

type LocationCanBeDisarmedConfigType = { status: LocationStatusEnum };

class LocationCanBeDisarmedFactory extends bg.Invariant<LocationCanBeDisarmedConfigType> {
  passes(config: LocationCanBeDisarmedConfigType) {
    return [LocationStatusEnum.armed].includes(config.status);
  }

  // Stryker disable next-line StringLiteral
  message = "location.can.be.disarmed";
  error = LocationsCanBeDisarmedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeDisarmed = new LocationCanBeDisarmedFactory();
