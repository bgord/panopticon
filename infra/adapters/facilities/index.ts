import type * as bg from "@bgord/bun";
import type { EventStoreType } from "+infra/tools/event-store";
import { createFacilityRepository } from "./facility-repository.adapter";

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort; EventStore: EventStoreType };

export function createFacilitiesAdapters(deps: Dependencies) {
  return {
    FacilityRepository: createFacilityRepository(deps),
  };
}
