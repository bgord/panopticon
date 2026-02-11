import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

// Stryker disable all
export const FACILITY_DELETE_COMMAND = "FACILITY_DELETE_COMMAND";
// Stryker restore all

export const FacilityDeleteCommand = z.object({
  ...bg.CommandEnvelopeSchema,
  name: z.literal(FACILITY_DELETE_COMMAND),
  revision: z.instanceof(tools.Revision),
  payload: z.object({ facilityId: VO.FacilityId, requesterId: Auth.VO.UserId }),
});

export type FacilityDeleteCommandType = z.infer<typeof FacilityDeleteCommand>;
