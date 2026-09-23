import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("LocationAlarmSettings.build", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [],
      deps,
    );

    expect(locationAlarmSettings.pullEvents()).toEqual([]);
  });
});
