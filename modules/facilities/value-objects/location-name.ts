import * as z from "zod/v4";

export const LocationNameError = { Type: "location.name.type", Invalid: "location.name.invalid" };

// 3 to 64 letters or digits, or underscores allowed
const CHARS_WHITELIST = /^[a-zA-Z0-9_]{3,64}$/;

// Stryker disable all
export const LocationName = z
  // Stryker restore all
  .string(LocationNameError.Type)
  .regex(CHARS_WHITELIST, LocationNameError.Invalid)
  .brand("LocationName");

export type LocationNameType = z.infer<typeof LocationName>;
