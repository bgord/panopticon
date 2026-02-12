import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

// Stryker disable all
class FacilityIsOwnedByRequesterError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, FacilityIsOwnedByRequesterError.prototype);
  }
}
// Stryker restore all

type FacilityIsOwnedByRequesterConfigType = {
  creatorId?: Auth.VO.UserIdType;
  requesterId: Auth.VO.UserIdType;
};

class FacilityIsOwnedByRequesterFactory extends bg.Invariant<FacilityIsOwnedByRequesterConfigType> {
  passes(config: FacilityIsOwnedByRequesterConfigType) {
    return config.creatorId === config.requesterId;
  }

  // Stryker disable all
  message = "facility.is.owned.by.requester";
  // Stryker restore all
  error = FacilityIsOwnedByRequesterError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const FacilityIsOwnedByRequester = new FacilityIsOwnedByRequesterFactory();
