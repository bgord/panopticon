import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";

// Stryker disable next-line StringLiteral
export const FACILITY_DELETE_COMMAND = "FACILITY_DELETE_COMMAND";

export const FacilityDeleteCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(FACILITY_DELETE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({ facilityId: FacilityId, requesterId: Auth.VO.UserId }),
});

export type FacilityDeleteCommandType = v.InferOutput<typeof FacilityDeleteCommand>;
