import * as bg from "@bgord/bun";
import * as v from "valibot";

// Stryker disable next-line StringLiteral
export const LocationId = v.pipe(bg.UUID, v.brand("LocationId"));

export type LocationIdType = v.InferOutput<typeof LocationId>;
