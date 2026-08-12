import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { MotionAlarmStatusEnum } from "../value-objects/motion-alarm-status";

// Stryker disable all
class MotionAlarmCanBeEscalatedError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, MotionAlarmCanBeEscalatedError.prototype);
  }
}
// Stryker restore all

type MotionAlarmCanBeEscalatedConfigType = {
  status: MotionAlarmStatusEnum;
  motionAlarmEscalationThreshold: tools.Duration;
  raisedAt: tools.TimestampValueType;
  now: tools.Timestamp;
};

class MotionAlarmCanBeEscalatedFactory extends bg.Invariant<MotionAlarmCanBeEscalatedConfigType> {
  passes(config: MotionAlarmCanBeEscalatedConfigType) {
    if (config.status !== MotionAlarmStatusEnum.raised) return false;
    return config.now
      .difference(tools.Timestamp.fromValueSafe(config.raisedAt))
      .isLongerThan(config.motionAlarmEscalationThreshold);
  }

  // Stryker disable next-line StringLiteral
  message = "motion.alarm.can.be.escalated.error";
  error = MotionAlarmCanBeEscalatedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MotionAlarmCanBeEscalated = new MotionAlarmCanBeEscalatedFactory();
