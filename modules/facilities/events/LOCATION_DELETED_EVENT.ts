import * as bg from "@bgord/bun";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_DELETED_EVENT = "LOCATION_DELETED_EVENT";

export const LocationDeletedEvent = z.object({
  ...bg.EventEnvelopeSchema,
  name: z.literal(LOCATION_DELETED_EVENT),
  payload: z.object({ locationId: VO.LocationId, requesterId: Auth.VO.UserId }),
});

export type LocationDeletedEventType = z.infer<typeof LocationDeletedEvent>;
