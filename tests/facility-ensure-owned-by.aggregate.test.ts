import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Facility.ensureOwnedBy", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", () => {
    const facility = Facilities.Aggregates.Facility.build(
      mocks.facilityId,
      [mocks.GenericFacilityCreatedEvent],
      deps,
    );

    expect(() => facility.ensureOwnedBy(mocks.userId)).not.toThrow();
    expect(() => facility.ensureOwnedBy(mocks.anotherUserId)).toThrow("facility.is.owned.by.requester");
  });
});
