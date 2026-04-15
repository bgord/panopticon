import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+facilities/value-objects";

export const MOTION_ALARM_ESCALATED_EVENT = "MOTION_ALARM_ESCALATED_EVENT";

export const MotionAlarmEscalatedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(MOTION_ALARM_ESCALATED_EVENT),
  payload: v.object({
    facilityId: VO.FacilityId,
    locationId: VO.LocationId,
    motionAlarmId: VO.MotionAlarmId,
    ownerId: Auth.VO.UserId,
  }),
});

export type MotionAlarmEscalatedEventType = v.InferOutput<typeof MotionAlarmEscalatedEvent>;
