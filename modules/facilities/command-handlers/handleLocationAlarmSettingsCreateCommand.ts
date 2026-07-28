import type * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";
import { LocationAlarmSettings } from "../aggregates/location-alarm-settings";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  repo: Facilities.Ports.LocationAlarmSettingsRepositoryPort;
};

export const handleLocationAlarmSettingsCreateCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.LocationAlarmSettingsCreateCommandType) => {
    const locationAlarmSettings = LocationAlarmSettings.create(
      command.payload.locationAlarmSettingsId,
      command.payload.facilityId,
      command.payload.locationId,
      command.payload.ownerId,
      deps,
    );

    await deps.repo.save(locationAlarmSettings);
  };
