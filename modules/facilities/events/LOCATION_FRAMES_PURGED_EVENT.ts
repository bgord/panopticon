import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as VO from "+facilities/value-objects";

export const LOCATION_FRAMES_PURGED_EVENT = "LOCATION_FRAMES_PURGED_EVENT";

export const LocationFramesPurgedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_FRAMES_PURGED_EVENT),
  payload: v.object({
    locationId: VO.LocationId,
    keys: v.array(tools.ObjectKey),
    cutoff: tools.TimestampValue,
  }),
});

export type LocationFramesPurgedEventType = v.InferOutput<typeof LocationFramesPurgedEvent>;
