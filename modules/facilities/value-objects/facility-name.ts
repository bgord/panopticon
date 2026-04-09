import * as v from "valibot";

export const FacilityNameError = { Type: "facility.name.type", Invalid: "facility.name.invalid" };

// 3 to 64 letters or digits, or underscores allowed
const CHARS_WHITELIST = /^[a-zA-Z0-9_]{3,64}$/;

export const FacilityName = v.pipe(
  v.string(FacilityNameError.Type),
  v.regex(CHARS_WHITELIST, FacilityNameError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("FacilityName"),
);

export type FacilityNameType = v.InferOutput<typeof FacilityName>;
