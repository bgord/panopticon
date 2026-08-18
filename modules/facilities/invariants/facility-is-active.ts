import * as bg from "@bgord/bun";
import { FacilityStatusEnum } from "../value-objects/facility-status";

class FacilityIsActiveError extends Error {}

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
