import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Facilities from "+facilities";

// Stryker disable all
export const MOTION_ALARM_ESCALATE_COMMAND = "MOTION_ALARM_ESCALATE_COMMAND";
// Stryker restore all

export const MotionAlarmEscalateCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(MOTION_ALARM_ESCALATE_COMMAND),
  revision: v.instance(tools.Revision),
  payload: v.object({ motionAlarmId: Facilities.VO.MotionAlarmId, ownerId: Auth.VO.UserId }),
});

export type MotionAlarmEscalateCommandType = v.InferOutput<typeof MotionAlarmEscalateCommand>;
