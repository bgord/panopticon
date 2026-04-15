import type * as Facilities from "+facilities";

type Dependencies = {
  repo: Facilities.Ports.LocationAlarmSettingsRepositoryPort;
};

export const handleLocationAlarmSettingsSimilarityThresholdChangeCommand =
  (deps: Dependencies) =>
  async (command: Facilities.Commands.LocationAlarmSettingsSimilarityThresholdChangeCommandType) => {
    const locationAlarmSettings = await deps.repo.load(command.payload.locationAlarmSettingsId);
    command.revision.validate(locationAlarmSettings.revision.value);
    locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
      command.payload.motionAlarmSimilarityThreshold,
      command.payload.requesterId,
    );

    await deps.repo.save(locationAlarmSettings);
  };
