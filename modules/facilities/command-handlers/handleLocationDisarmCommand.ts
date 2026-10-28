import type * as Facilities from "+facilities";

type Dependencies = {
  LocationRepo: Facilities.Ports.LocationRepositoryPort;
};

export const handleLocationDisarmCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.LocationDisarmCommandType) => {
    const location = await deps.LocationRepo.load(command.payload.locationId);
    command.revision.validate(location.revision.value);
    location.disarm(command.payload.requesterId);

    await deps.LocationRepo.save(location);
  };
