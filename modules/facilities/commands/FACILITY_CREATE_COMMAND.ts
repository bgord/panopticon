import * as bg from "@bgord/bun";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

// Stryker disable all
export const FACILITY_CREATE_COMMAND = "FACILITY_CREATE_COMMAND";
// Stryker restore all

export const FacilityCreateCommand = z.object({
  ...bg.CommandEnvelopeSchema,
  name: z.literal(FACILITY_CREATE_COMMAND),
  payload: z.object({
    facilityId: VO.FacilityId,
    facilityname: VO.FacilityName,
    creatorId: Auth.VO.UserId,
  }),
});

export type FacilityCreateCommandType = z.infer<typeof FacilityCreateCommand>;
