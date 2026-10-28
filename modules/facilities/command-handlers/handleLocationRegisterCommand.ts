import type * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";
import { Location } from "../aggregates/location";
import { LocationsPerFacilityLimit } from "../invariants/locations-per-facility-limit";

type Dependencies = {
  FacilityRepo: Facilities.Ports.FacilityRepositoryPort;
  LocationRepo: Facilities.Ports.LocationRepositoryPort;
  IdProvider: bg.IdProviderPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  Clock: bg.ClockPort;
  GetLocationCountPerFacilityQuery: Facilities.Queries.GetLocationCountPerFacility;
};

export const handleLocationRegisterCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.LocationRegisterCommandType) => {
    const facility = await deps.FacilityRepo.load(command.payload.facilityId);
    facility.ensureCanRegisterLocation(command.payload.creatorId);

    const count = await deps.GetLocationCountPerFacilityQuery.execute(facility.id);
    LocationsPerFacilityLimit.enforce({ count });

    const location = Location.register(
      command.payload.locationId,
      command.payload.locationName,
      command.payload.facilityId,
      command.payload.ingestionKeyHash,
      command.payload.creatorId,
      deps,
    );

    await deps.LocationRepo.save(location);
  };
