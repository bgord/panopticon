import * as bg from "@bgord/bun";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const FACILITY_CREATED_EVENT = "FACILITY_CREATED_EVENT";

export const FacilityCreatedEvent = z.object({
  ...bg.EventEnvelopeSchema,
  name: z.literal(FACILITY_CREATED_EVENT),
  payload: z.object({ facilityId: VO.FacilityId, facilityName: VO.FacilityName, creatorId: Auth.VO.UserId }),
});

export type FacilityCreatedEventType = z.infer<typeof FacilityCreatedEvent>;
