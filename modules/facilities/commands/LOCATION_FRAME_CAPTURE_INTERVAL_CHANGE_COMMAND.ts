import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

// Stryker disable all
export const LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND =
  "LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND";
// Stryker restore all

export const LocationFrameCaptureIntervalChangeCommand = z.object({
  ...bg.CommandEnvelopeSchema,
  name: z.literal(LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND),
  revision: z.instanceof(tools.Revision),
  payload: z.object({
    frameCaptureIntervalMinutes: VO.FrameCaptureIntervalMinutes,
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationFrameCaptureIntervalChangeCommandType = z.infer<
  typeof LocationFrameCaptureIntervalChangeCommand
>;
