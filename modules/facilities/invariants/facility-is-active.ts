import * as bg from "@bgord/bun";
import { FacilityStatusEnum } from "../value-objects/facility-status";

// Stryker disable all
class FacilityIsActiveError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, FacilityIsActiveError.prototype);
  }
}
// Stryker restore all

type FacilityIsActiveConfigType = { status: FacilityStatusEnum };

class FacilityIsActiveFactory extends bg.Invariant<FacilityIsActiveConfigType> {
  passes(config: FacilityIsActiveConfigType) {
    return config.status === FacilityStatusEnum.active;
  }

  // Stryker disable next-line StringLiteral
  message = "facility.is.active";
  error = FacilityIsActiveError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const FacilityIsActive = new FacilityIsActiveFactory();
