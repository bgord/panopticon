import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

// Stryker disable all
class LocationsCanBeDeletedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsCanBeDeletedError.prototype);
  }
}
// Stryker restore all

type LocationCanBeDeletedConfigType = { status: Facilities.VO.LocationStatusEnum };

class LocationCanBeDeletedFactory extends bg.Invariant<LocationCanBeDeletedConfigType> {
  passes(config: LocationCanBeDeletedConfigType) {
    return [Facilities.VO.LocationStatusEnum.disarmed, Facilities.VO.LocationStatusEnum.armed].includes(
      config.status,
    );
  }

  // Stryker disable all
  message = "location.can.be.deleted";
  // Stryker restore all
  error = LocationsCanBeDeletedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeDeleted = new LocationCanBeDeletedFactory();
