import * as bg from "@bgord/bun";
import type * as z from "zod/v4";

// Stryker disable all
export const FacilityId = bg.UUID.brand("FacilityId");
// Stryker restore all
export type FacilityIdType = z.infer<typeof FacilityId>;
