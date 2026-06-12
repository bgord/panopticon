import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { LocationId } from "../value-objects/location-id";

export const LOCATION_DELETED_EVENT = "LOCATION_DELETED_EVENT";

export const LocationDeletedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_DELETED_EVENT),
  payload: v.object({ locationId: LocationId, requesterId: Auth.VO.UserId }),
});

export type LocationDeletedEventType = v.InferOutput<typeof LocationDeletedEvent>;
