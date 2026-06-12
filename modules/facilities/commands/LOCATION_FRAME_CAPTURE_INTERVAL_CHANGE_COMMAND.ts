import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";
import { LocationId } from "../value-objects/location-id";
import { FrameCaptureIntervalMinutes } from "../value-objects/frame-capture-interval-minutes";

export const LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND =
  // Stryker disable next-line StringLiteral
  "LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND";

export const LocationFrameCaptureIntervalChangeCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    frameCaptureIntervalMinutes: FrameCaptureIntervalMinutes,
    facilityId: FacilityId,
    locationId: LocationId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationFrameCaptureIntervalChangeCommandType = v.InferOutput<
  typeof LocationFrameCaptureIntervalChangeCommand
>;
