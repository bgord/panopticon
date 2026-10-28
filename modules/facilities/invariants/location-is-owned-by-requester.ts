import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

class LocationIsOwnedByRequesterError extends Error {}

type LocationIsOwnedByRequesterConfigType = {
  creatorId?: Auth.VO.UserIdType;
  requesterId: Auth.VO.UserIdType;
};

class LocationIsOwnedByRequesterFactory extends bg.Invariant<LocationIsOwnedByRequesterConfigType> {
  passes(config: LocationIsOwnedByRequesterConfigType) {
    return config.creatorId === config.requesterId;
  }

  // Stryker disable next-line StringLiteral
  message = "location.is.owned.by.requester";
  error = LocationIsOwnedByRequesterError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const LocationIsOwnedByRequester = new LocationIsOwnedByRequesterFactory();
