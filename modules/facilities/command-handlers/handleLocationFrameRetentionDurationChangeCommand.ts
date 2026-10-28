import type * as Facilities from "+facilities";

type Dependencies = {
  LocationRepo: Facilities.Ports.LocationRepositoryPort;
};

export const handleLocationFrameRetentionDurationChangeCommand =
  (deps: Dependencies) =>
  async (command: Facilities.Commands.LocationFrameRetentionDurationChangeCommandType) => {
    const location = await deps.LocationRepo.load(command.payload.locationId);
    command.revision.validate(location.revision.value);
    location.changeFrameRetentionDuration(
      command.payload.frameRetentionDurationDays,
      command.payload.requesterId,
    );

    await deps.LocationRepo.save(location);
  };
