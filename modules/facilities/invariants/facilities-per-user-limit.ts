import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";

// Stryker disable all
class FacilitiesPerUserLimitError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, FacilitiesPerUserLimitError.prototype);
  }
}
// Stryker restore all

type FacilitiesPerUserLimitConfigType = { count: tools.IntegerNonNegativeType; userId: Auth.VO.UserIdType };

class FacilitiesPerUserLimitFactory extends bg.Invariant<FacilitiesPerUserLimitConfigType> {
  passes(config: FacilitiesPerUserLimitConfigType) {
    return config.count <= 5;
  }

  // Stryker disable all
  message = "facilities.per.user.limit";
  // Stryker restore all
  error = FacilitiesPerUserLimitError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const FacilitiesPerUserLimit = new FacilitiesPerUserLimitFactory();
