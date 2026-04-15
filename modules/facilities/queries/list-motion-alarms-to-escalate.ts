import type * as Facilities from "+facilities";

export interface ListMotionAlarmsToEscalate {
  execute(): Promise<ReadonlyArray<Pick<Facilities.VO.MotionAlarmSnapshot, "id" | "ownerId" | "revision">>>;
}
