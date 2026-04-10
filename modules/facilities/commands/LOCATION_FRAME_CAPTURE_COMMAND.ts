import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Facilities from "+facilities";

// Stryker disable all
export const LOCATION_FRAME_CAPTURE_COMMAND = "LOCATION_FRAME_CAPTURE_COMMAND";
// Stryker restore all

export const LocationFrameCaptureCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_FRAME_CAPTURE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    facilityId: Facilities.VO.FacilityId,
    locationId: Facilities.VO.LocationId,
    timestamp: tools.TimestampValue,
    ingestionKeyHash: bg.HashValue,
    absoluteFilePath: v.pipe(v.string(), v.minLength(1)),
  }),
});

export type LocationFrameCaptureCommandType = v.InferOutput<typeof LocationFrameCaptureCommand>;
