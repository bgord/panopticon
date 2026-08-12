import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const LOCATION_SNAPSHOT_EVENT = "LOCATION_SNAPSHOT_EVENT";

export const LocationSnapshotEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(LOCATION_SNAPSHOT_EVENT),
  payload: v.object({
    id: VO.LocationId,
    revision: tools.RevisionValue,
    status: v.enum(VO.LocationStatusEnum),
    facilityId: VO.FacilityId,
    frameCaptureInterval: VO.FrameCaptureIntervalMinutes,
    frameRetentionDuration: VO.FrameRetentionDurationDays,
    ingestionKeyHash: bg.HashValue,
    lastFrameCapturedAt: v.nullable(tools.TimestampValue),
    name: VO.LocationName,
    creatorId: Auth.VO.UserId,
  }),
});

export type LocationSnapshotEventType = v.InferOutput<typeof LocationSnapshotEvent>;
