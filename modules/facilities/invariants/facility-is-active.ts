import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

// Stryker disable all
class FacilityIsActiveError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, FacilityIsActiveError.prototype);
  }
}
// Stryker restore all

type FacilityIsActiveConfigType = { status: Facilities.VO.FacilityStatusEnum };

class FacilityIsActiveFactory extends bg.Invariant<FacilityIsActiveConfigType> {
  passes(config: FacilityIsActiveConfigType) {
    return config.status === Facilities.VO.FacilityStatusEnum.active;
  }

  // Stryker disable all
  message = "facility.is.active";
  // Stryker restore all
  error = FacilityIsActiveError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const FacilityIsActive = new FacilityIsActiveFactory();
