import * as bg from "@bgord/bun";
import * as v from "valibot";

// Stryker disable all
export const LocationId = v.pipe(bg.UUID, v.brand("LocationId"));
// Stryker restore all
export type LocationIdType = v.InferOutput<typeof LocationId>;
