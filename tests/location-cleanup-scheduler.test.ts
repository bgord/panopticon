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
    JobDispatcher: di.Tools.JobQueue,
    ListArmedLocationsRetentionsQuery: di.Adapters.Facilities.ListArmedLocationsRetentionsQuery,
  });

  test("onHourHasPassedEvent", async () => {
    using enqueue = spyOn(di.Tools.JobQueue, "enqueue");
    using _ = spyOn(di.Adapters.Facilities.ListArmedLocationsRetentionsQuery, "execute").mockResolvedValue([
      { id: mocks.locationId, frameRetentionDurationDays: mocks.frameRetentionDurationDays },
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(enqueue).toHaveBeenCalledWith(mocks.GenericLocationFramesCleanupJob);
  });

  test("onHourHasPassedEvent - no locations", async () => {
    using enqueue = spyOn(di.Tools.JobQueue, "enqueue");
    using _ = spyOn(di.Adapters.Facilities.ListArmedLocationsRetentionsQuery, "execute").mockResolvedValue(
      [],
    );

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });
});
