import * as bg from "@bgord/bun";
import { LocationStatusEnum } from "../value-objects/location-status";

class LocationsCanBeDeletedError extends Error {}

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
