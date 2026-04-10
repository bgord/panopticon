import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";

// Stryker disable all
export const LOCATION_ARM_COMMAND = "LOCATION_ARM_COMMAND";
// Stryker restore all

export const LocationArmCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_ARM_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    locationId: Facilities.VO.LocationId,
    facilityId: Facilities.VO.FacilityId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationArmCommandType = v.InferOutput<typeof LocationArmCommand>;
