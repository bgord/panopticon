import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  repo: Facilities.Ports.FacilityRepositoryPort;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  GetFacilityCountPerUserQuery: Facilities.Queries.GetFacilityCountPerUser;
};

export const handleFacilityCreateCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.FacilityCreateCommandType) => {
    const count = await deps.GetFacilityCountPerUserQuery.execute(command.payload.creatorId);

    Facilities.Invariants.FacilitiesPerUserLimit.enforce({ count });

    const facility = Facilities.Aggregates.Facility.create(
      command.payload.facilityId,
      command.payload.facilityName,
      command.payload.creatorId,
      deps,
    );

    await deps.repo.save(facility);
  };
