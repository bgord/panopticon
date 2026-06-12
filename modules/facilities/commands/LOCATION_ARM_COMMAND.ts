import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";
import { LocationId } from "../value-objects/location-id";

// Stryker disable next-line StringLiteral
export const LOCATION_ARM_COMMAND = "LOCATION_ARM_COMMAND";

export const LocationArmCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_ARM_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    locationId: LocationId,
    facilityId: FacilityId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationArmCommandType = v.InferOutput<typeof LocationArmCommand>;
