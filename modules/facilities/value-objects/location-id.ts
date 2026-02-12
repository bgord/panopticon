import * as bg from "@bgord/bun";
import type * as z from "zod/v4";

// Stryker disable all
export const LocationId = bg.UUID.brand("LocationId");
// Stryker restore all
export type LocationIdType = z.infer<typeof LocationId>;
