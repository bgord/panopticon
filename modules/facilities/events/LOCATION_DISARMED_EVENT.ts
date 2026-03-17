import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_DISARMED_EVENT = "LOCATION_DISARMED_EVENT";

export const LocationDisarmedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_DISARMED_EVENT),
  payload: v.object({ facilityId: VO.FacilityId, locationId: VO.LocationId, requesterId: Auth.VO.UserId }),
});

export type LocationDisarmedEventType = v.InferOutput<typeof LocationDisarmedEvent>;
