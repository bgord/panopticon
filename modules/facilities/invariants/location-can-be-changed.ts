import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

// Stryker disable all
class LocationsCanBeChangedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsCanBeChangedError.prototype);
  }
}
// Stryker restore all

type LocationCanBeChangedConfigType = { status: Facilities.VO.LocationStatusEnum };

class LocationCanBeChangedFactory extends bg.Invariant<LocationCanBeChangedConfigType> {
  passes(config: LocationCanBeChangedConfigType) {
    return [Facilities.VO.LocationStatusEnum.disarmed, Facilities.VO.LocationStatusEnum.armed].includes(
      config.status,
    );
  }

  // Stryker disable all
  message = "location.can.be.changed";
  // Stryker restore all
  error = LocationsCanBeChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationCanBeChanged = new LocationCanBeChangedFactory();
