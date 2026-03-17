import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const FACILITY_DELETED_EVENT = "FACILITY_DELETED_EVENT";

export const FacilityDeletedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(FACILITY_DELETED_EVENT),
  payload: v.object({ facilityId: VO.FacilityId, requesterId: Auth.VO.UserId }),
});

export type FacilityDeletedEventType = v.InferOutput<typeof FacilityDeletedEvent>;
