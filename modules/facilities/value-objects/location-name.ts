import * as v from "valibot";
import { LocationNameMax, LocationNameMin } from "./location-name.validation";

export const LocationNameError = { Type: "location.name.type", Invalid: "location.name.invalid" };

// 3 to 64 letters or digits, or underscores allowed
const CHARS_WHITELIST = new RegExp(`^[a-zA-Z0-9_]{${LocationNameMin},${LocationNameMax}}$`);

export const LocationName = v.pipe(
  v.string(LocationNameError.Type),
  v.regex(CHARS_WHITELIST, LocationNameError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("LocationName"),
);

export type LocationNameType = v.InferOutput<typeof LocationName>;
