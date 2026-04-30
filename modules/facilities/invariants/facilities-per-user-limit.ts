import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

// Stryker disable all
class FacilitiesPerUserLimitError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, FacilitiesPerUserLimitError.prototype);
  }
}
// Stryker restore all

type FacilitiesPerUserLimitConfigType = { count: tools.IntegerNonNegativeType };

class FacilitiesPerUserLimitFactory extends bg.Invariant<FacilitiesPerUserLimitConfigType> {
  passes(config: FacilitiesPerUserLimitConfigType) {
    return config.count <= 5;
  }

  // Stryker disable next-line StringLiteral
  message = "facilities.per.user.limit";
  error = FacilitiesPerUserLimitError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const FacilitiesPerUserLimit = new FacilitiesPerUserLimitFactory();
