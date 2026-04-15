import * as bg from "@bgord/bun";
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
};

class MotionAlarmCanBeEscalatedFactory extends bg.Invariant<MotionAlarmCanBeEscalatedConfigType> {
  passes(config: MotionAlarmCanBeEscalatedConfigType) {
    return config.status === Facilities.VO.MotionAlarmStatusEnum.raised;
  }

  // Stryker disable all
  message = "motion.alarm.can.be.escalated.error";
  // Stryker restore all
  error = MotionAlarmCanBeEscalatedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MotionAlarmCanBeEscalated = new MotionAlarmCanBeEscalatedFactory();
