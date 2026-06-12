import * as bg from "@bgord/bun";
import { LocationStatusEnum } from "../value-objects/location-status";

// Stryker disable all
class LocationsCanBeDeletedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsCanBeDeletedError.prototype);
  }
}
// Stryker restore all

type LocationCanBeDeletedConfigType = { status: LocationStatusEnum };

class LocationCanBeDeletedFactory extends bg.Invariant<LocationCanBeDeletedConfigType> {
  passes(config: LocationCanBeDeletedConfigType) {
    return [LocationStatusEnum.disarmed, LocationStatusEnum.armed].includes(config.status);
  }

  // Stryker disable next-line StringLiteral
  message = "location.can.be.deleted";
  error = LocationsCanBeDeletedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeDeleted = new LocationCanBeDeletedFactory();
