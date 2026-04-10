import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

// Stryker disable all
class LocationsCanBeDisarmedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsCanBeDisarmedError.prototype);
  }
}
// Stryker restore all

type LocationCanBeDisarmedConfigType = { status: Facilities.VO.LocationStatusEnum };

class LocationCanBeDisarmedFactory extends bg.Invariant<LocationCanBeDisarmedConfigType> {
  passes(config: LocationCanBeDisarmedConfigType) {
    return [Facilities.VO.LocationStatusEnum.armed].includes(config.status);
  }

  // Stryker disable all
  message = "location.can.be.disarmed";
  // Stryker restore all
  error = LocationsCanBeDisarmedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeDisarmed = new LocationCanBeDisarmedFactory();
