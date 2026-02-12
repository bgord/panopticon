import * as bg from "@bgord/bun";
import type * as z from "zod/v4";

export const LocationId = bg.UUID;
export type LocationIdType = z.infer<typeof LocationId>;
