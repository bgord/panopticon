import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as VO from "+facilities/value-objects";

export const LOCATION_FRAME_CAPTURED_EVENT = "LOCATION_FRAME_CAPTURED_EVENT";

export const LocationFrameCapturedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_FRAME_CAPTURED_EVENT),
  payload: v.object({
    frameCaptureIntervalMinutes: VO.FrameCaptureIntervalMinutes,
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    timestamp: tools.TimestampValue,
    key: tools.ObjectKey,
    etag: bg.HashValue,
  }),
});

export type LocationFrameCapturedEventType = v.InferOutput<typeof LocationFrameCapturedEvent>;
