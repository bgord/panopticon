import * as bg from "@bgord/bun";
import * as z from "zod/v4";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT = "LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT";

export const LocationFrameCaptureIntervalChangedEvent = z.object({
  ...bg.EventEnvelopeSchema,
  name: z.literal(LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT),
  payload: z.object({
    frameCaptureIntervalMinutes: VO.FrameCaptureIntervalMinutes,
    locationId: VO.LocationId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationFrameCaptureIntervalChangedEventType = z.infer<
  typeof LocationFrameCaptureIntervalChangedEvent
>;
