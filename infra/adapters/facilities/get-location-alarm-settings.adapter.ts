import type * as Facilities from "+facilities";

class GetLocationAlarmSettingsQueryDrizzle implements Facilities.Queries.GetLocationAlarmSettings {
  async execute(
    _locationId: Facilities.VO.LocationIdType,
  ): Promise<Facilities.VO.LocationAlarmSettingsSnapshot | null> {
    return null;
  }
}

export const GetLocationAlarmSettingsQuery = new GetLocationAlarmSettingsQueryDrizzle();
