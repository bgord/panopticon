import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

// Stryker disable all
class LocationsIsArmedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsIsArmedError.prototype);
  }
}
// Stryker restore all

type LocationIsArmedConfigType = { status: Facilities.VO.LocationStatusEnum };

class LocationIsArmedFactory extends bg.Invariant<LocationIsArmedConfigType> {
  passes(config: LocationIsArmedConfigType) {
    return config.status === Facilities.VO.LocationStatusEnum.armed;
  }

  // Stryker disable all
  message = "location.is.armed";
  // Stryker restore all
  error = LocationsIsArmedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationIsArmed = new LocationIsArmedFactory();
