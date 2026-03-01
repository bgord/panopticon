import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

// Stryker disable all
export const LOCATION_DISARM_COMMAND = "LOCATION_DISARM_COMMAND";
// Stryker restore all

export const LocationDisarmCommand = z.object({
  ...bg.CommandEnvelopeSchema,
  name: z.literal(LOCATION_DISARM_COMMAND),
  revision: z.instanceof(tools.Revision),
  payload: z.object({ locationId: VO.LocationId, facilityId: VO.FacilityId, requesterId: Auth.VO.UserId }),
});

export type LocationDisarmCommandType = z.infer<typeof LocationDisarmCommand>;
