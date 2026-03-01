import * as bg from "@bgord/bun";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_DISARMED_EVENT = "LOCATION_DISARMED_EVENT";

export const LocationDisarmedEvent = z.object({
  ...bg.EventEnvelopeSchema,
  name: z.literal(LOCATION_DISARMED_EVENT),
  payload: z.object({ facilityId: VO.FacilityId, locationId: VO.LocationId, requesterId: Auth.VO.UserId }),
});

export type LocationDisarmedEventType = z.infer<typeof LocationDisarmedEvent>;
