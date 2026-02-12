import type * as bg from "@bgord/bun";
import type { EventStoreType } from "+infra/tools/event-store";
import { createFacilityRepository } from "./facility-repository.adapter";
import { GetFacilityCounterPerUserQuery } from "./get-facility-count-per-user.adapter";
import { GetLocationCountPerFacilityQuery } from "./get-location-count-per-facility.adapter";

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort; EventStore: EventStoreType };

export function createFacilitiesAdapters(deps: Dependencies) {
  return {
    FacilityRepository: createFacilityRepository(deps),
    GetFacilityCounterPerUserQuery,
    GetLocationCountPerFacilityQuery,
  };
}
