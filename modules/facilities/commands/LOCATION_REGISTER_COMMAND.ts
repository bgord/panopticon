import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";
import { LocationId } from "../value-objects/location-id";
import { LocationName } from "../value-objects/location-name";

// Stryker disable next-line StringLiteral
export const LOCATION_REGISTER_COMMAND = "LOCATION_REGISTER_COMMAND";

export const LocationRegisterCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_REGISTER_COMMAND),
  payload: v.object({
    locationId: LocationId,
    locationName: LocationName,
    facilityId: FacilityId,
    ingestionKeyHash: bg.HashValue,
    creatorId: Auth.VO.UserId,
  }),
});

export type LocationRegisterCommandType = v.InferOutput<typeof LocationRegisterCommand>;
