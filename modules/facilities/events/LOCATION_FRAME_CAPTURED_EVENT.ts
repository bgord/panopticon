import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as z from "zod/v4";
import * as VO from "+facilities/value-objects";

export const LOCATION_FRAME_CAPTURED_EVENT = "LOCATION_FRAME_CAPTURED_EVENT";

export const LocationFrameCapturedEvent = z.object({
  ...bg.EventEnvelopeSchema,
  name: z.literal(LOCATION_FRAME_CAPTURED_EVENT),
  payload: z.object({
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    timestamp: tools.TimestampValue,
    key: tools.ObjectKey,
    etag: bg.HashValue,
  }),
});

export type LocationFrameCapturedEventType = z.infer<typeof LocationFrameCapturedEvent>;
