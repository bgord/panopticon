import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

// Stryker disable all
class LocationsPerFacilityLimitError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationsPerFacilityLimitError.prototype);
  }
}
// Stryker restore all

type LocationsPerFacilityLimitConfigType = { count: tools.IntegerNonNegativeType };

class LocationsPerFacilityLimitFactory extends bg.Invariant<LocationsPerFacilityLimitConfigType> {
  passes(config: LocationsPerFacilityLimitConfigType) {
    return config.count <= 5;
  }

  // Stryker disable next-line StringLiteral
  message = "locations.per.facility.limit";
  error = LocationsPerFacilityLimitError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationsPerFacilityLimit = new LocationsPerFacilityLimitFactory();
