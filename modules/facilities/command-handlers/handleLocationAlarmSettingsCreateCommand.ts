import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Facilities.Ports.LocationAlarmSettingsRepositoryPort;
};

export const handleLocationAlarmSettingsCreateCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.LocationAlarmSettingsCreateCommandType) => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.create(
      command.payload.locationAlarmSettingsId,
      command.payload.facilityId,
      command.payload.locationId,
      command.payload.ownerId,
      deps,
    );

    await deps.repo.save(locationAlarmSettings);
  };
