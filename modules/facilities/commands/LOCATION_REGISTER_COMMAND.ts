import * as bg from "@bgord/bun";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

// Stryker disable all
export const LOCATION_REGISTER_COMMAND = "LOCATION_REGISTER_COMMAND";
// Stryker restore all

export const LocationRegisterCommand = z.object({
  ...bg.CommandEnvelopeSchema,
  name: z.literal(LOCATION_REGISTER_COMMAND),
  payload: z.object({
    locationId: VO.LocationId,
    locationName: VO.LocationName,
    facilityId: VO.FacilityId,
    ingestionKeyHash: bg.HashValue,
    creatorId: Auth.VO.UserId,
  }),
});

export type LocationRegisterCommandType = z.infer<typeof LocationRegisterCommand>;
