import type * as Facilities from "+facilities";

type Dependencies = {
  FacilityRepo: Facilities.Ports.FacilityRepositoryPort;
  LocationRepo: Facilities.Ports.LocationRepositoryPort;
};

export const handlehandleLocationFrameCaptureIntervalChangeCommand =
  (deps: Dependencies) =>
  async (command: Facilities.Commands.LocationFrameCaptureIntervalChangeCommandType) => {
    const facility = await deps.FacilityRepo.load(command.payload.facilityId);
    facility.ensureOwnedBy(command.payload.requesterId);
  };
