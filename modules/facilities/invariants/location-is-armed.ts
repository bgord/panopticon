import * as bg from "@bgord/bun";
import * as VO from "+facilities/value-objects";

// Stryker disable all
class LocationsIsArmedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsIsArmedError.prototype);
  }
}
// Stryker restore all

type LocationIsArmedConfigType = { status: VO.LocationStatusEnum };

class LocationIsArmedFactory extends bg.Invariant<LocationIsArmedConfigType> {
  passes(config: LocationIsArmedConfigType) {
    return config.status === VO.LocationStatusEnum.armed;
  }

  // Stryker disable all
  message = "location.is.armed";
  // Stryker restore all
  error = LocationsIsArmedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationIsArmed = new LocationIsArmedFactory();
