import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("LocationAlarmSettings.create", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", async () => {
    using _ = spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision);

    await bg.CorrelationStorage.run(mocks.correlationId, () => {
      const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.create(
        mocks.locationAlarmSettingsId,
        mocks.facilityId,
        mocks.locationId,
        mocks.userId,
        deps,
      );

      expect(locationAlarmSettings.pullEvents()).toEqual([mocks.GenericLocationAlarmSettingsCreatedEvent]);
    });
  });
});
