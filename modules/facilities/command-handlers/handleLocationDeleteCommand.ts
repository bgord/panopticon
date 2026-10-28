import type * as Facilities from "+facilities";

type Dependencies = {
  LocationRepo: Facilities.Ports.LocationRepositoryPort;
};

export const handleLocationDeleteCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.LocationDeleteCommandType) => {
    const location = await deps.LocationRepo.load(command.payload.locationId);
    command.revision.validate(location.revision.value);
    location.delete(command.payload.requesterId);

    await deps.LocationRepo.save(location);
  };
