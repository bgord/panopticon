import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_REGISTERED_EVENT = "LOCATION_REGISTERED_EVENT";

export const LocationRegisteredEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_REGISTERED_EVENT),
  payload: v.object({
    locationId: VO.LocationId,
    locationName: VO.LocationName,
    facilityId: VO.FacilityId,
    ingestionKeyHash: bg.HashValue,
    creatorId: Auth.VO.UserId,
  }),
});

export type LocationRegisteredEventType = v.InferOutput<typeof LocationRegisteredEvent>;
