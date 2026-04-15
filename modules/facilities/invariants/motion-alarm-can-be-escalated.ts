import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";

// Stryker disable all
class MotionAlarmCanBeEscalatedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, MotionAlarmCanBeEscalatedError.prototype);
  }
}
// Stryker restore all

type MotionAlarmCanBeEscalatedConfigType = {
  status: Facilities.VO.MotionAlarmStatusEnum;
  motionAlarmEscalationThreshold: tools.Duration;
  raisedAt: tools.TimestampValueType;
  now: tools.Timestamp;
};

class MotionAlarmCanBeEscalatedFactory extends bg.Invariant<MotionAlarmCanBeEscalatedConfigType> {
  passes(config: MotionAlarmCanBeEscalatedConfigType) {
    if (config.status !== Facilities.VO.MotionAlarmStatusEnum.raised) return false;
    return config.now
      .difference(tools.Timestamp.fromValue(config.raisedAt))
      .isLongerThan(config.motionAlarmEscalationThreshold);
  }

  // Stryker disable all
  message = "motion.alarm.can.be.escalated.error";
  // Stryker restore all
  error = MotionAlarmCanBeEscalatedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MotionAlarmCanBeEscalated = new MotionAlarmCanBeEscalatedFactory();
