import * as bg from "@bgord/bun";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const FACILITY_DELETED_EVENT = "FACILITY_DELETED_EVENT";

export const FacilityDeletedEvent = z.object({
  ...bg.EventEnvelopeSchema,
  name: z.literal(FACILITY_DELETED_EVENT),
  payload: z.object({ facilityId: VO.FacilityId, requesterId: Auth.VO.UserId }),
});

export type FacilityDeletedEventType = z.infer<typeof FacilityDeletedEvent>;
