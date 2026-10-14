import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Location.frameKey", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("LocationExists", async () => {
    const location = Facilities.Aggregates.Location.build(mocks.locationId, [], deps);

    expect(() => location.frameKey(mocks.facilityId, mocks.T0.ms)).toThrow(
      Facilities.Invariants.LocationExists.error,
    );
  });

  test("happy path", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    const key = location.frameKey(mocks.facilityId, mocks.T0.ms);

    expect(key).toEqual(
      Facilities.VO.FrameKeyFactory.stable(mocks.userId, mocks.facilityId, mocks.locationId, mocks.T0.ms),
    );
  });
});
