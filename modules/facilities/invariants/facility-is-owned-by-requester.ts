import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

// Stryker disable all
class FacilitiesIsOwnedByRequesterError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, FacilitiesIsOwnedByRequesterError.prototype);
  }
}
// Stryker restore all

type FacilitiesIsOwnedByRequesterConfigType = {
  creatorId?: Auth.VO.UserIdType;
  requesterId: Auth.VO.UserIdType;
};

class FacilitiesIsOwnedByRequesterFactory extends bg.Invariant<FacilitiesIsOwnedByRequesterConfigType> {
  passes(config: FacilitiesIsOwnedByRequesterConfigType) {
    return config.creatorId === config.requesterId;
  }

  // Stryker disable all
  message = "facilities.per.user.limit";
  // Stryker restore all
  error = FacilitiesIsOwnedByRequesterError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const FacilitiesIsOwnedByRequester = new FacilitiesIsOwnedByRequesterFactory();
