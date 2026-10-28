import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { MotionAlarmId } from "../value-objects/motion-alarm-id";

// Stryker disable next-line StringLiteral
export const MOTION_ALARM_RESOLVE_COMMAND = "MOTION_ALARM_RESOLVE_COMMAND";

export const MotionAlarmResolveCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(MOTION_ALARM_RESOLVE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({ motionAlarmId: MotionAlarmId, requesterId: Auth.VO.UserId }),
});

export type MotionAlarmResolveCommandType = v.InferOutput<typeof MotionAlarmResolveCommand>;
