import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";
import { FrameRetentionDurationDays } from "../value-objects/frame-retention-duration";
import { LocationId } from "../value-objects/location-id";

export const LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND =
  // Stryker disable next-line StringLiteral
  "LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND";

export const LocationFrameRetentionDurationChangeCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    frameRetentionDurationDays: FrameRetentionDurationDays,
    facilityId: FacilityId,
    locationId: LocationId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationFrameRetentionDurationChangeCommandType = v.InferOutput<
  typeof LocationFrameRetentionDurationChangeCommand
>;
