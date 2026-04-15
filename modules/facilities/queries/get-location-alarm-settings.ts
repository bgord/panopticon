import type * as Facilities from "+facilities";

export interface GetLocationAlarmSettings {
  execute(
    locationId: Facilities.VO.LocationIdType,
  ): Promise<Facilities.VO.LocationAlarmSettingsSnapshot | null>;
}
