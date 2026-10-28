import type * as Facilities from "+facilities";

type Dependencies = {
  LocationRepo: Facilities.Ports.LocationRepositoryPort;
};

export const handleLocationFrameCaptureIntervalChangeCommand =
  (deps: Dependencies) =>
  async (command: Facilities.Commands.LocationFrameCaptureIntervalChangeCommandType) => {
    const location = await deps.LocationRepo.load(command.payload.locationId);
    command.revision.validate(location.revision.value);
    location.changeFrameCaptureInterval(
      command.payload.frameCaptureIntervalMinutes,
      command.payload.requesterId,
    );

    await deps.LocationRepo.save(location);
  };
