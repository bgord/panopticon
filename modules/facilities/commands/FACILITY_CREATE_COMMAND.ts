import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

// Stryker disable all
export const FACILITY_CREATE_COMMAND = "FACILITY_CREATE_COMMAND";
// Stryker restore all

export const FacilityCreateCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(FACILITY_CREATE_COMMAND),
  payload: v.object({
    facilityId: VO.FacilityId,
    facilityName: VO.FacilityName,
    creatorId: Auth.VO.UserId,
  }),
});

export type FacilityCreateCommandType = v.InferOutput<typeof FacilityCreateCommand>;
