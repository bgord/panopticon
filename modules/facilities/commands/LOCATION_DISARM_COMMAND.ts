import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";
import { LocationId } from "../value-objects/location-id";

// Stryker disable next-line StringLiteral
export const LOCATION_DISARM_COMMAND = "LOCATION_DISARM_COMMAND";

export const LocationDisarmCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_DISARM_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    locationId: LocationId,
    facilityId: FacilityId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationDisarmCommandType = v.InferOutput<typeof LocationDisarmCommand>;
