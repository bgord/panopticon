import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

// Stryker disable all
class MotionAlarmIsActionableError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, MotionAlarmIsActionableError.prototype);
  }
}
// Stryker restore all

type MotionAlarmIsActionableConfigType = { status: Facilities.VO.MotionAlarmStatusEnum };

class MotionAlarmIsActionableFactory extends bg.Invariant<MotionAlarmIsActionableConfigType> {
  passes(config: MotionAlarmIsActionableConfigType) {
    return [
      Facilities.VO.MotionAlarmStatusEnum.raised,
      Facilities.VO.MotionAlarmStatusEnum.escalated,
    ].includes(config.status);
  }

  // Stryker disable all
  message = "motion.alarm.is.actionable";
  // Stryker restore all
  error = MotionAlarmIsActionableError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MotionAlarmIsActionable = new MotionAlarmIsActionableFactory();
