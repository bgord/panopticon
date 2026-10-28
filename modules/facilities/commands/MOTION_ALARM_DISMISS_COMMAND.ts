import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { MotionAlarmId } from "../value-objects/motion-alarm-id";

// Stryker disable next-line StringLiteral
export const MOTION_ALARM_DISMISS_COMMAND = "MOTION_ALARM_DISMISS_COMMAND";

export const MotionAlarmDismissCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(MOTION_ALARM_DISMISS_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({ motionAlarmId: MotionAlarmId, requesterId: Auth.VO.UserId }),
});

export type MotionAlarmDismissCommandType = v.InferOutput<typeof MotionAlarmDismissCommand>;
