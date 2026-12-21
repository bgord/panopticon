import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("LocationCleanupScheduler", async () => {
  const di = await bootstrap();
  const policy = new Facilities.Policies.LocationCleanupScheduler({
    ...di.Tools,
    ...di.Adapters.System,
    JobDispatcher: di.Tools.JobDispatcher,
    ListLocationsRetentionsQuery: di.Adapters.Facilities.ListLocationsRetentionsQuery,
  });

  test("onHourHasPassedEvent", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Facilities.ListLocationsRetentionsQuery, "execute").mockResolvedValue([
      { id: mocks.locationId, frameRetentionDurationDays: mocks.frameRetentionDurationDays },
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(enqueue).toHaveBeenCalledWith(mocks.GenericLocationFramesCleanupJob);
  });

  test("onHourHasPassedEvent - no locations", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Facilities.ListLocationsRetentionsQuery, "execute").mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("subscribes to HOUR_HAS_PASSED_EVENT", () => {
    using on = spyOn(di.Tools.EventBus, "on");

    new Facilities.Policies.LocationCleanupScheduler({
      ...di.Tools,
      ...di.Adapters.System,
      JobDispatcher: di.Tools.JobDispatcher,
      ListLocationsRetentionsQuery: di.Adapters.Facilities.ListLocationsRetentionsQuery,
    });

    expect(on).toHaveBeenCalledWith("HOUR_HAS_PASSED_EVENT", expect.any(Function));
  });
});
