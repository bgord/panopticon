import type * as Facilities from "+facilities";

export interface LocationAlarmSettingsRepositoryPort {
  load(id: Facilities.VO.LocationAlarmSettingsIdType): Promise<Facilities.Aggregates.LocationAlarmSettings>;
  save(aggregate: Facilities.Aggregates.LocationAlarmSettings): Promise<void>;
}
