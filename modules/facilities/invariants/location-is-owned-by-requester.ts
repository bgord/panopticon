import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

// Stryker disable all
class LocationIsOwnedByRequesterError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, LocationIsOwnedByRequesterError.prototype);
  }
}
// Stryker restore all

type LocationIsOwnedByRequesterConfigType = {
  creatorId?: Auth.VO.UserIdType;
  requesterId: Auth.VO.UserIdType;
};

class LocationIsOwnedByRequesterFactory extends bg.Invariant<LocationIsOwnedByRequesterConfigType> {
  passes(config: LocationIsOwnedByRequesterConfigType) {
    return config.creatorId === config.requesterId;
  }

  // Stryker disable all
  message = "location.is.owned.by.requester";
  // Stryker restore all
  error = LocationIsOwnedByRequesterError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationIsOwnedByRequester = new LocationIsOwnedByRequesterFactory();
