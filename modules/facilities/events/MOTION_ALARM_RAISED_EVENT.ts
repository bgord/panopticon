import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as VO from "+facilities/value-objects";

export const MOTION_ALARM_RAISED_EVENT = "MOTION_ALARM_RAISED_EVENT";

export const MotionAlarmRaisedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(MOTION_ALARM_RAISED_EVENT),
  payload: v.object({
    motionAlarmId: VO.MotionAlarmId,
    timestamp: tools.TimestampValue,
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    triggers: v.strictTuple([tools.ObjectKey, tools.ObjectKey]),
  }),
});

export type MotionAlarmRaisedEventType = v.InferOutput<typeof MotionAlarmRaisedEvent>;
