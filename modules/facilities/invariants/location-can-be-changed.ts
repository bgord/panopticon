import * as bg from "@bgord/bun";
import { LocationStatusEnum } from "../value-objects/location-status";

class LocationsCanBeChangedError extends Error {}

type LocationCanBeChangedConfigType = { status: LocationStatusEnum };

class LocationCanBeChangedFactory extends bg.Invariant<LocationCanBeChangedConfigType> {
  passes(config: LocationCanBeChangedConfigType) {
    return [LocationStatusEnum.disarmed, LocationStatusEnum.armed].includes(config.status);
  }

  // Stryker disable next-line StringLiteral
  message = "location.can.be.changed";
  error = LocationsCanBeChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeChanged = new LocationCanBeChangedFactory();
