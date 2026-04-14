import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as VO from "+facilities/value-objects";

export const LOCATION_FRAME_CAPTURED_EVENT = "LOCATION_FRAME_CAPTURED_EVENT";

export const LocationFrameCapturedEventV1 = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_FRAME_CAPTURED_EVENT),
  payload: v.object({
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    timestamp: tools.TimestampValue,
    key: tools.ObjectKey,
    etag: bg.HashValue,
  }),
});

export const LocationFrameCapturedEventV2 = v.object({
  ...bg.EventEnvelopeSchema,
  version: v.literal(2),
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

export type LocationFrameCapturedEventV1Type = v.InferOutput<typeof LocationFrameCapturedEventV1>;
export type LocationFrameCapturedEventV2Type = v.InferOutput<typeof LocationFrameCapturedEventV2>;

export const LocationFrameCapturedEventUpcaster = new bg.EventUpcasterStep<
  LocationFrameCapturedEventV1Type,
  LocationFrameCapturedEventV2Type
>({
  fromVersion: 1,
  toVersion: 2,
  upcast: (payload) => ({
    ...payload,
    frameCaptureIntervalMinutes: v.parse(
      VO.FrameCaptureIntervalMinutes,
      VO.FrameCaptureIntervalMinutesDefaultValue,
    ),
  }),
});
