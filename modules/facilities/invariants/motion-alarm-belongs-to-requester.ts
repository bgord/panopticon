import * as bg from "@bgord/bun";
import type * as Auth from "+auth";

// Stryker disable all
class MotionAlarmBelongsToRequesterError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, MotionAlarmBelongsToRequesterError.prototype);
  }
}
// Stryker restore all

type MotionAlarmBelongsToRequesterConfigType = {
  ownerId?: Auth.VO.UserIdType;
  requesterId: Auth.VO.UserIdType;
};

class MotionAlarmBelongsToRequesterFactory extends bg.Invariant<MotionAlarmBelongsToRequesterConfigType> {
  passes(config: MotionAlarmBelongsToRequesterConfigType) {
    return config.ownerId === config.requesterId;
  }

  // Stryker disable all
  message = "motion.alarm.belongs.to.requester";
  // Stryker restore all
  error = MotionAlarmBelongsToRequesterError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MotionAlarmBelongsToRequester = new MotionAlarmBelongsToRequesterFactory();
