import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Location.build", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", () => {
    const location = Facilities.Aggregates.Location.build(mocks.locationId, [], deps);

    expect(location.pullEvents()).toEqual([]);
  });
});
