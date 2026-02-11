import * as bg from "@bgord/bun";
import type * as z from "zod/v4";

export const FacilityId = bg.UUID;
export type FacilityIdType = z.infer<typeof FacilityId>;
