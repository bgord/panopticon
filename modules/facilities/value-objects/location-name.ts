import * as v from "valibot";

export const LocationNameError = { Type: "location.name.type", Invalid: "location.name.invalid" };

// 3 to 64 letters or digits, or underscores allowed
const CHARS_WHITELIST = /^[a-zA-Z0-9_]{3,64}$/;

export const LocationName = v.pipe(
  v.string(LocationNameError.Type),
  v.regex(CHARS_WHITELIST, LocationNameError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("LocationName"),
);

export type LocationNameType = v.InferOutput<typeof LocationName>;
