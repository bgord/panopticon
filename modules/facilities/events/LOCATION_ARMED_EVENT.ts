import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_ARMED_EVENT = "LOCATION_ARMED_EVENT";

export const LocationArmedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_ARMED_EVENT),
  payload: v.object({ facilityId: VO.FacilityId, locationId: VO.LocationId, requesterId: Auth.VO.UserId }),
});

export type LocationArmedEventType = v.InferOutput<typeof LocationArmedEvent>;
