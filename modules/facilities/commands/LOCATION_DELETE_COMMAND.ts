import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

// Stryker disable all
export const LOCATION_DELETE_COMMAND = "LOCATION_DELETE_COMMAND";
// Stryker restore all

export const LocationDeleteCommand = z.object({
  ...bg.CommandEnvelopeSchema,
  name: z.literal(LOCATION_DELETE_COMMAND),
  revision: z.instanceof(tools.Revision),
  payload: z.object({ locationId: VO.LocationId, facilityId: VO.FacilityId, requesterId: Auth.VO.UserId }),
});

export type LocationDeleteCommandType = z.infer<typeof LocationDeleteCommand>;
