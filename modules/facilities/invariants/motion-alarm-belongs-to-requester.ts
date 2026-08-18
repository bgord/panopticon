import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

class MotionAlarmBelongsToRequesterError extends Error {}

type MotionAlarmBelongsToRequesterConfigType = {
  ownerId?: Auth.VO.UserIdType;
  requesterId: Auth.VO.UserIdType;
};

class MotionAlarmBelongsToRequesterFactory extends bg.Invariant<MotionAlarmBelongsToRequesterConfigType> {
  passes(config: MotionAlarmBelongsToRequesterConfigType) {
    return config.ownerId === config.requesterId;
  }

  // Stryker disable next-line StringLiteral
  message = "motion.alarm.belongs.to.requester";
  error = MotionAlarmBelongsToRequesterError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MotionAlarmBelongsToRequester = new MotionAlarmBelongsToRequesterFactory();
