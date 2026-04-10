import type * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";
import { createFacilityRepository } from "./facility-repository.adapter";
import { GetFacilityCounterPerUserQuery } from "./get-facility-count-per-user.adapter";
import { GetLocationCountPerFacilityQuery } from "./get-location-count-per-facility.adapter";
import { ListActiveLocationsRetentionsQuery } from "./list-active-locations-retentions.adapter";
import { ListExpiredLocationFramesQuery } from "./list-expired-location-frames.adapter";
import { ListFacilitiesForUserQuery } from "./list-facilities-for-user.adapter";
import { ListFacilityLocationIds } from "./list-facility-location-ids.adapter";
import { ListFacilityLocations } from "./list-facility-locations.adapter";
import { ListLocationFrameKeys } from "./list-location-frame-keys.adapter";
import { ListLocationFramesQuery } from "./list-location-frames.adapter";
import { createLocationRepository } from "./location-repository.adapter";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  EventStore: bg.EventStorePort<
    Facilities.Aggregates.FacilityEventType | Facilities.Aggregates.LocationEventType
  >;
};

export function createFacilitiesAdapters(deps: Dependencies) {
  return {
    FacilityRepository: createFacilityRepository(deps),
    LocationRepository: createLocationRepository(deps),
    GetFacilityCounterPerUserQuery,
    GetLocationCountPerFacilityQuery,
    ListFacilityLocationIds,
    ListLocationFrameKeys,
    ListActiveLocationsRetentionsQuery,
    ListExpiredLocationFramesQuery,
    ListFacilitiesForUserQuery,
    ListFacilityLocations,
    ListLocationFramesQuery,
  };
}
