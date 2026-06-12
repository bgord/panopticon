import * as bg from "@bgord/bun";
import { MotionAlarmStatusEnum } from "../value-objects/motion-alarm-status";

// Stryker disable all
class MotionAlarmIsActionableError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, MotionAlarmIsActionableError.prototype);
  }
}
// Stryker restore all

type MotionAlarmIsActionableConfigType = { status: MotionAlarmStatusEnum };

class MotionAlarmIsActionableFactory extends bg.Invariant<MotionAlarmIsActionableConfigType> {
  passes(config: MotionAlarmIsActionableConfigType) {
    return [MotionAlarmStatusEnum.raised, MotionAlarmStatusEnum.escalated].includes(config.status);
  }

  // Stryker disable next-line StringLiteral
  message = "motion.alarm.is.actionable";
  error = MotionAlarmIsActionableError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MotionAlarmIsActionable = new MotionAlarmIsActionableFactory();
