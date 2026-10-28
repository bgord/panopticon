import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Facility.ensureCanRegisterLocation", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent],
      deps,
    );

    expect(() => facility.ensureCanRegisterLocation(mocks.userId)).not.toThrow();
  });

  test("FacilityIsOwnedByRequester", () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent],
      deps,
    );

    expect(() => facility.ensureCanRegisterLocation(mocks.anotherUserId)).toThrow(
      "facility.is.owned.by.requester",
    );
  });

  test("FacilityIsOwnedByRequester - already deleted", () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent],
      deps,
    );

    expect(() => facility.ensureCanRegisterLocation(mocks.anotherUserId)).toThrow(
      "facility.is.owned.by.requester",
    );
  });

  test("FacilityIsActive", () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent],
      deps,
    );

    expect(() => facility.ensureCanRegisterLocation(mocks.userId)).toThrow("facility.is.active");
  });
});
