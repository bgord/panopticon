import type * as Facilities from "+facilities";

type Dependencies = {
  FacilityRepo: Facilities.Ports.FacilityRepositoryPort;
  LocationRepo: Facilities.Ports.LocationRepositoryPort;
};

export const handleLocationArmCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.LocationArmCommandType) => {
    const facility = await deps.FacilityRepo.load(command.payload.facilityId);
    facility.ensureOwnedBy(command.payload.requesterId);

    const location = await deps.LocationRepo.load(command.payload.locationId);
    command.revision.validate(location.revision.value);
    location.arm(command.payload.requesterId);

    await deps.LocationRepo.save(location);
  };
