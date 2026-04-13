import type * as Facilities from "+facilities";

export interface MotionAlarmRepositoryPort {
  load(id: Facilities.VO.MotionAlarmIdType): Promise<Facilities.Aggregates.MotionAlarm>;
  save(aggregate: Facilities.Aggregates.MotionAlarm): Promise<void>;
}
