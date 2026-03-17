import * as bg from "@bgord/bun";
import * as v from "valibot";

export const FacilityId = v.pipe(bg.UUID, v.brand("FacilityId"));
export type FacilityIdType = v.InferOutput<typeof FacilityId>;
