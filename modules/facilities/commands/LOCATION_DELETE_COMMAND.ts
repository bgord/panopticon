import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";

// Stryker disable all
export const LOCATION_DELETE_COMMAND = "LOCATION_DELETE_COMMAND";
// Stryker restore all

export const LocationDeleteCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_DELETE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    locationId: Facilities.VO.LocationId,
    facilityId: Facilities.VO.FacilityId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationDeleteCommandType = v.InferOutput<typeof LocationDeleteCommand>;
