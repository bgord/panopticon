import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

class FacilityIsOwnedByRequesterError extends Error {}

type FacilityIsOwnedByRequesterConfigType = {
  creatorId?: Auth.VO.UserIdType;
  requesterId: Auth.VO.UserIdType;
};

class FacilityIsOwnedByRequesterFactory extends bg.Invariant<FacilityIsOwnedByRequesterConfigType> {
  passes(config: FacilityIsOwnedByRequesterConfigType) {
    return config.creatorId === config.requesterId;
  }

  // Stryker disable next-line StringLiteral
  message = "facility.is.owned.by.requester";
  error = FacilityIsOwnedByRequesterError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const FacilityIsOwnedByRequester = new FacilityIsOwnedByRequesterFactory();
