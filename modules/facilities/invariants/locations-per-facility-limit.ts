import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class LocationsPerFacilityLimitError extends Error {}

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
