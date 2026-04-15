import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

export interface ListMotionAlarmsToEscalate {
  execute(
    escalationThreshold: tools.Duration,
  ): Promise<ReadonlyArray<Pick<Facilities.VO.MotionAlarmSnapshot, "id" | "ownerId" | "revision">>>;
}
