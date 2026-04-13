import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Facility", async () => {
  const di = await bootstrap();

  test("build new aggregate", () => {
    const facility = Facilities.Aggregates.Facility.build(mocks.facilityId, [], di.Adapters.System);

    expect(facility.pullEvents()).toEqual([]);
  });

  test("create", async () => {
    using _ = spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision);

    await bg.CorrelationStorage.run(mocks.correlationId, () => {
      const facility = Facilities.Aggregates.Facility.create(
        mocks.facilityId,
        mocks.facilityName,
        mocks.userId,
        di.Adapters.System,
      );

      expect(facility.pullEvents()).toEqual([mocks.GenericFacilityCreatedEvent]);
    });
  });

  test("delete", async () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => facility.delete(mocks.userId));

    expect(facility.pullEvents()).toEqual([mocks.GenericFacilityDeletedEvent]);
  });

  test("delete - FacilityIsOwnedByRequester", async () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent],
      di.Adapters.System,
    );

    expect(() => facility.delete(mocks.anotherUserId)).toThrow(
      Facilities.Invariants.FacilityIsOwnedByRequester.error,
    );
  });

  test("delete - FacilityIsOwnedByRequester - already deleted", async () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent],
      di.Adapters.System,
    );

    expect(() => facility.delete(mocks.userId)).toThrow(Facilities.Invariants.FacilityIsActive.error);
  });

  test("ensureOwnedBy", () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent],
      di.Adapters.System,
    );

    expect(() => facility.ensureOwnedBy(mocks.userId)).not.toThrow();
    expect(() => facility.ensureOwnedBy(mocks.anotherUserId)).toThrow(
      Facilities.Invariants.FacilityIsOwnedByRequester.error,
    );
  });
});
