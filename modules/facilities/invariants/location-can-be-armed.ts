import * as bg from "@bgord/bun";
import { LocationStatusEnum } from "../value-objects/location-status";

// Stryker disable all
class LocationsCanBeArmedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsCanBeArmedError.prototype);
  }
}
// Stryker restore all

type LocationCanBeArmedConfigType = { status: LocationStatusEnum };

class LocationCanBeArmedFactory extends bg.Invariant<LocationCanBeArmedConfigType> {
  passes(config: LocationCanBeArmedConfigType) {
    return [LocationStatusEnum.disarmed].includes(config.status);
  }

  // Stryker disable next-line StringLiteral
  message = "location.can.be.armed";
  error = LocationsCanBeArmedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeArmed = new LocationCanBeArmedFactory();
