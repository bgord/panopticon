import * as bg from "@bgord/bun";
import * as VO from "+facilities/value-objects";

// Stryker disable all
class LocationsCanBeDisarmedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsCanBeDisarmedError.prototype);
  }
}
// Stryker restore all

type LocationCanBeDisarmedConfigType = { status: VO.LocationStatusEnum };

class LocationCanBeDisarmedFactory extends bg.Invariant<LocationCanBeDisarmedConfigType> {
  passes(config: LocationCanBeDisarmedConfigType) {
    return [VO.LocationStatusEnum.armed].includes(config.status);
  }

  // Stryker disable all
  message = "location.can.be.disarmed";
  // Stryker restore all
  error = LocationsCanBeDisarmedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeDisarmed = new LocationCanBeDisarmedFactory();
