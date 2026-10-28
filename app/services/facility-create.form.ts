import {
  FacilityNameMax,
  FacilityNameMin,
} from "../../modules/facilities/value-objects/facility-name.validation";

export const Form = {
  facilityName: { pattern: { min: FacilityNameMin, max: FacilityNameMax }, field: { name: "facilityName" } },
};
