import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import { LocationId } from "../value-objects/location-id";

export const LOCATION_FRAMES_CLEANUP_JOB = "LOCATION_FRAMES_CLEANUP_JOB";

export const LocationFramesCleanupJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(LOCATION_FRAMES_CLEANUP_JOB),
  payload: v.object({ locationId: LocationId, cutoff: tools.TimestampValue }),
});

export type LocationFramesCleanupJobType = v.InferOutput<typeof LocationFramesCleanupJobSchema>;
