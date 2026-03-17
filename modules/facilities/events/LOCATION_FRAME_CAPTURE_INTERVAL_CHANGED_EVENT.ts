import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT = "LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT";

export const LocationFrameCaptureIntervalChangedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT),
  payload: v.object({
    frameCaptureIntervalMinutes: VO.FrameCaptureIntervalMinutes,
    locationId: VO.LocationId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationFrameCaptureIntervalChangedEventType = v.InferOutput<
  typeof LocationFrameCaptureIntervalChangedEvent
>;
