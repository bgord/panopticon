import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  FacilityRepo: Facilities.Ports.FacilityRepositoryPort;
  LocationRepo: Facilities.Ports.LocationRepositoryPort;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  GetLocationCountPerFacilityQuery: Facilities.Queries.GetLocationCountPerFacility;
};

export const handleLocationRegisterCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.LocationRegisterCommandType) => {
    const facility = await deps.FacilityRepo.load(command.payload.facilityId);
    facility.ensureOwnedBy(command.payload.creatorId);

    const count = await deps.GetLocationCountPerFacilityQuery.execute(facility.id);
    Facilities.Invariants.LocationsPerFacilityLimit.enforce({ count });

    const location = Facilities.Aggregates.Location.register(
      command.payload.locationId,
      command.payload.locationName,
      command.payload.facilityId,
      command.payload.ingestionKeyHash,
      command.payload.creatorId,
      deps,
    );

    await deps.LocationRepo.save(location);
  };
