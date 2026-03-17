import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Policies from "+facilities/policies";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

const interval = tools.Duration.Ms(300);

describe("LocationCleaner", async () => {
  const di = await bootstrap();
  registerEventHandlers(di);
  registerCommandHandlers(di);

  const policy = new Policies.LocationCleaner(
    { batch: v.parse(tools.IntegerPositive, 1), interval },
    {
      ...di.Adapters.System,
      ...di.Tools,
      ListLocationFrameKeys: di.Adapters.Facilities.ListLocationFrameKeys,
    },
  );

  test("onLocationDeletedEvent - single batch", async () => {
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using sleeperWait = spyOn(di.Adapters.System.Sleeper, "wait");
    using _ = spyOn(di.Adapters.Facilities.ListLocationFrameKeys, "execute").mockResolvedValue([
      mocks.frameObjectKey,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onLocationDeletedEvent(mocks.GenericLocationDeletedEvent),
    );

    expect(remoteFileStorageDelete).toHaveBeenCalledTimes(1);
    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.frameObjectKey);
    expect(sleeperWait).toHaveBeenCalledTimes(1);
    expect(sleeperWait).toHaveBeenCalledWith(interval);
  });

  test("onLocationDeletedEvent - two batches", async () => {
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using sleeperWait = spyOn(di.Adapters.System.Sleeper, "wait");
    using _ = spyOn(di.Adapters.Facilities.ListLocationFrameKeys, "execute").mockResolvedValue([
      mocks.frameObjectKey,
      mocks.frameObjectKey,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onLocationDeletedEvent(mocks.GenericLocationDeletedEvent),
    );

    expect(remoteFileStorageDelete).toHaveBeenCalledTimes(2);
    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.frameObjectKey);
    expect(sleeperWait).toHaveBeenCalledTimes(2);
    expect(sleeperWait).toHaveBeenCalledWith(interval);
  });
});
