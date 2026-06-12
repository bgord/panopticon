import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";
import { FacilityName } from "../value-objects/facility-name";

// Stryker disable next-line StringLiteral
export const FACILITY_CREATE_COMMAND = "FACILITY_CREATE_COMMAND";

export const FacilityCreateCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(FACILITY_CREATE_COMMAND),
  payload: v.object({ facilityId: FacilityId, facilityName: FacilityName, creatorId: Auth.VO.UserId }),
});

export type FacilityCreateCommandType = v.InferOutput<typeof FacilityCreateCommand>;
