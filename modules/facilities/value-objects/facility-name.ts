import * as z from "zod/v4";

export const FacilityNameError = {
  Type: "facility.name.type",
  Invalid: "facility.name.invalid",
} as const;

// 3 to 64 letters or digits, or underscores allowed
const CHARS_WHITELIST = /^[a-zA-Z0-9_]{3,64}$/;

// Stryker disable all
export const FacilityName = z
  // Stryker restore all
  .string(FacilityNameError.Type)
  .regex(CHARS_WHITELIST, FacilityNameError.Invalid)
  .brand("FacilityName");

export type FacilityNameType = z.infer<typeof FacilityName>;
