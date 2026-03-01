import * as bg from "@bgord/bun";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_ARMED_EVENT = "LOCATION_ARMED_EVENT";

export const LocationArmedEvent = z.object({
  ...bg.EventEnvelopeSchema,
  name: z.literal(LOCATION_ARMED_EVENT),
  payload: z.object({ facilityId: VO.FacilityId, locationId: VO.LocationId, requesterId: Auth.VO.UserId }),
});

export type LocationArmedEventType = z.infer<typeof LocationArmedEvent>;
