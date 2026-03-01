import * as bg from "@bgord/bun";
import * as VO from "+facilities/value-objects";

// Stryker disable all
class LocationsCanBeChangedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsCanBeChangedError.prototype);
  }
}
// Stryker restore all

type LocationCanBeChangedConfigType = { status: VO.LocationStatusEnum };

class LocationCanBeChangedFactory extends bg.Invariant<LocationCanBeChangedConfigType> {
  passes(config: LocationCanBeChangedConfigType) {
    return [VO.LocationStatusEnum.registered, VO.LocationStatusEnum.armed].includes(config.status);
  }

  // Stryker disable all
  message = "location.can.be.changed";
  // Stryker restore all
  error = LocationsCanBeChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeChanged = new LocationCanBeChangedFactory();
