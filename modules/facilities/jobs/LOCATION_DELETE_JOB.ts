import * as bg from "@bgord/bun";
import * as v from "valibot";
import { LocationId } from "../value-objects/location-id";

export const LOCATION_DELETE_JOB = "LOCATION_DELETE_JOB";

export const LocationDeleteJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(LOCATION_DELETE_JOB),
  payload: v.object({ locationId: LocationId }),
});

export type LocationDeleteJobType = v.InferOutput<typeof LocationDeleteJobSchema>;
