import * as bg from "@bgord/bun";
import * as VO from "+facilities/value-objects";

// Stryker disable all
class LocationsIsNotDeletedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsIsNotDeletedError.prototype);
  }
}
// Stryker restore all

type LocationIsNotDeletedConfigType = { status: VO.LocationStatusEnum };

class LocationIsNotDeletedFactory extends bg.Invariant<LocationIsNotDeletedConfigType> {
  passes(config: LocationIsNotDeletedConfigType) {
    return [VO.LocationStatusEnum.registered].includes(config.status);
  }

  // Stryker disable all
  message = "location.is.not.deleted";
  // Stryker restore all
  error = LocationsIsNotDeletedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationIsNotDeleted = new LocationIsNotDeletedFactory();
