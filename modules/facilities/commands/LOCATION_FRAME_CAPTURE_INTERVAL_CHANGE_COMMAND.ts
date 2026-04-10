import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";

// Stryker disable all
export const LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND =
  "LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND";
// Stryker restore all

export const LocationFrameCaptureIntervalChangeCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    frameCaptureIntervalMinutes: Facilities.VO.FrameCaptureIntervalMinutes,
    facilityId: Facilities.VO.FacilityId,
    locationId: Facilities.VO.LocationId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationFrameCaptureIntervalChangeCommandType = v.InferOutput<
  typeof LocationFrameCaptureIntervalChangeCommand
>;
