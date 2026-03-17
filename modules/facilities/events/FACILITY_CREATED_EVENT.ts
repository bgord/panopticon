import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const FACILITY_CREATED_EVENT = "FACILITY_CREATED_EVENT";

export const FacilityCreatedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(FACILITY_CREATED_EVENT),
  payload: v.object({ facilityId: VO.FacilityId, facilityName: VO.FacilityName, creatorId: Auth.VO.UserId }),
});

export type FacilityCreatedEventType = v.InferOutput<typeof FacilityCreatedEvent>;
