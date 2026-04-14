import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const MOTION_ALARM_DISMISSED_EVENT = "MOTION_ALARM_DISMISSED_EVENT";

export const MotionAlarmDismissedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(MOTION_ALARM_DISMISSED_EVENT),
  payload: v.object({ motionAlarmId: VO.MotionAlarmId, ownerId: Auth.VO.UserId }),
});

export type MotionAlarmDismissedEventType = v.InferOutput<typeof MotionAlarmDismissedEvent>;
