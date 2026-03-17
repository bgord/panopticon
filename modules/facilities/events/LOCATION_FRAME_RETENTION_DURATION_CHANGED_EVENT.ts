import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT =
  "LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT";

export const LocationFrameRetentionDurationChangedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT),
  payload: v.object({
    frameRetentionDurationDays: VO.FrameRetentionDurationDays,
    locationId: VO.LocationId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationFrameRetentionDurationChangedEventType = v.InferOutput<
  typeof LocationFrameRetentionDurationChangedEvent
>;
