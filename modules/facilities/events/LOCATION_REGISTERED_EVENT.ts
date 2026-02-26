import * as bg from "@bgord/bun";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_REGISTERED_EVENT = "LOCATION_REGISTERED_EVENT";

export const LocationRegisteredEvent = z.object({
  ...bg.EventEnvelopeSchema,
  name: z.literal(LOCATION_REGISTERED_EVENT),
  payload: z.object({
    locationId: VO.LocationId,
    locationName: VO.LocationName,
    facilityId: VO.FacilityId,
    ingestionKeyHash: bg.HashValue,
    creatorId: Auth.VO.UserId,
  }),
});

export type LocationRegisteredEventType = z.infer<typeof LocationRegisteredEvent>;
