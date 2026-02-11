import type * as Facilities from "+facilities";

export const handleFacilityDeleteCommand =
  (repo: Facilities.Ports.FacilityRepositoryPort) =>
  async (command: Facilities.Commands.FacilityDeleteCommandType) => {
    const facility = await repo.load(command.payload.facilityId);
    command.revision.validate(facility.revision.value);
    facility.delete(command.payload.requesterId);
    await repo.save(facility);
  };
