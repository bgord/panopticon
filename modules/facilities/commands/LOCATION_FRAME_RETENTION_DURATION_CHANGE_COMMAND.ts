import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

// Stryker disable all
export const LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND =
  "LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND";
// Stryker restore all

export const LocationFrameRetentionDurationChangeCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({
    frameRetentionDurationDays: VO.FrameRetentionDurationDays,
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    requesterId: Auth.VO.UserId,
  }),
});

export type LocationFrameRetentionDurationChangeCommandType = v.InferOutput<
  typeof LocationFrameRetentionDurationChangeCommand
>;
