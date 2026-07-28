import type * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";
import { Facility } from "../aggregates/facility";
import { FacilitiesPerUserLimit } from "../invariants/facilities-per-user-limit";

type Dependencies = {
  repo: Facilities.Ports.FacilityRepositoryPort;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  GetFacilityCountPerUserQuery: Facilities.Queries.GetFacilityCountPerUser;
};

export const handleFacilityCreateCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.FacilityCreateCommandType) => {
    const count = await deps.GetFacilityCountPerUserQuery.execute(command.payload.creatorId);

    FacilitiesPerUserLimit.enforce({ count });

    const facility = Facility.create(
      command.payload.facilityId,
      command.payload.facilityName,
      command.payload.creatorId,
      deps,
    );

    await deps.repo.save(facility);
  };
