import * as bg from "@bgord/bun";
import type * as Queries from "+facilities/queries";
import type * as VO from "+facilities/value-objects";
import { MotionAlarmIsActionable } from "../invariants/motion-alarm-is-actionable";

type MotionAlarmActionsFacts = { status: VO.MotionAlarmStatusEnum };

export class MotionAlarmActions {
  constructor(private readonly facts: MotionAlarmActionsFacts) {}

  calculate(): Queries.LocationMotionAlarmListItem["actions"] {
    return {
      resolve: bg.ActionState.of(MotionAlarmIsActionable.passes({ status: this.facts.status })),
      dismiss: bg.ActionState.of(MotionAlarmIsActionable.passes({ status: this.facts.status })),
    };
  }
}
