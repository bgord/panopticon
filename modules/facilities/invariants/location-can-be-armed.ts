import * as bg from "@bgord/bun";
import * as VO from "+facilities/value-objects";

// Stryker disable all
class LocationsCanBeArmedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsCanBeArmedError.prototype);
  }
}
// Stryker restore all

type LocationCanBeArmedConfigType = { status: VO.LocationStatusEnum };

class LocationCanBeArmedFactory extends bg.Invariant<LocationCanBeArmedConfigType> {
  passes(config: LocationCanBeArmedConfigType) {
    return [VO.LocationStatusEnum.registered].includes(config.status);
  }

  // Stryker disable all
  message = "location.can.be.armed";
  // Stryker restore all
  error = LocationsCanBeArmedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeArmed = new LocationCanBeArmedFactory();
