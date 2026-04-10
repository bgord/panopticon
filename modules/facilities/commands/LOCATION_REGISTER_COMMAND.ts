import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";

// Stryker disable all
export const LOCATION_REGISTER_COMMAND = "LOCATION_REGISTER_COMMAND";
// Stryker restore all

export const LocationRegisterCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_REGISTER_COMMAND),
  payload: v.object({
    locationId: Facilities.VO.LocationId,
    locationName: Facilities.VO.LocationName,
    facilityId: Facilities.VO.FacilityId,
    ingestionKeyHash: bg.HashValue,
    creatorId: Auth.VO.UserId,
  }),
});

export type LocationRegisterCommandType = v.InferOutput<typeof LocationRegisterCommand>;
