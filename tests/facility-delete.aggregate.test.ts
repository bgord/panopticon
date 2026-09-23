import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Facility.delete", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path - after create on the same instance", async () => {
    await bg.CorrelationStorage.run(mocks.correlationId, () => {
      const facility = Facilities.Aggregates.Facility.create(
        mocks.facilityId,
        mocks.facilityName,
        mocks.userId,
        deps,
      );

      facility.delete(mocks.userId);

      expect(facility.pullEvents()).toEqual([
        mocks.GenericFacilityCreatedEvent,
        mocks.GenericFacilityDeletedEvent,
      ]);
    });
  });

  test("FacilityIsOwnedByRequester", async () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent],
      deps,
    );

    expect(() => facility.delete(mocks.anotherUserId)).toThrow("facility.is.owned.by.requester");
  });

  test("FacilityIsActive - already deleted", async () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent],
      deps,
    );

    expect(() => facility.delete(mocks.userId)).toThrow("facility.is.active");
  });
});
