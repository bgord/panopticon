import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

class MotionAlarmBelongsToRequesterError extends Error {}

type MotionAlarmBelongsToRequesterConfigType = {
  motionAlarm: { ownerId: Auth.VO.UserIdType } | undefined;
  requesterId: Auth.VO.UserIdType;
};
type MotionAlarmBelongsToRequesterPassedConfigType = {
  motionAlarm: { ownerId: Auth.VO.UserIdType };
  requesterId: Auth.VO.UserIdType;
};

class MotionAlarmBelongsToRequesterFactory extends bg.Invariant<
  MotionAlarmBelongsToRequesterConfigType,
  MotionAlarmBelongsToRequesterPassedConfigType
> {
  passes(config: MotionAlarmBelongsToRequesterConfigType) {
    return config.motionAlarm?.ownerId === config.requesterId;
  }

  // Stryker disable next-line StringLiteral
  message = "motion.alarm.belongs.to.requester";
  error = MotionAlarmBelongsToRequesterError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MotionAlarmBelongsToRequester = new MotionAlarmBelongsToRequesterFactory();
