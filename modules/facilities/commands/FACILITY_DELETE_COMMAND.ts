import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";

// Stryker disable all
export const FACILITY_DELETE_COMMAND = "FACILITY_DELETE_COMMAND";
// Stryker restore all

export const FacilityDeleteCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(FACILITY_DELETE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({ facilityId: Facilities.VO.FacilityId, requesterId: Auth.VO.UserId }),
});

export type FacilityDeleteCommandType = v.InferOutput<typeof FacilityDeleteCommand>;
