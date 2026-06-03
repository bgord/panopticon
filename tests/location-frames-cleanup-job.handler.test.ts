import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

const config = {
  limit: tools.Int.positive(2),
  batch: tools.Int.positive(1),
  interval: tools.Duration.Ms(100),
};

describe("LocationFramesCleanupJobHandler", async () => {
  const di = await bootstrap();

  const handler = Facilities.JobHandlers.LocationFramesCleanupJobHandler(config, {
    ...di.Tools,
    ...di.Adapters.System,
    ListExpiredLocationFramesQuery: di.Adapters.Facilities.ListExpiredLocationFramesQuery,
  });

  test("one frame", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using sleeperWait = spyOn(di.Adapters.System.Sleeper, "wait");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using query = spyOn(di.Adapters.Facilities.ListExpiredLocationFramesQuery, "execute").mockResolvedValue([
      mocks.frameObjectKey,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      handler(mocks.GenericLocationFramesCleanupJob),
    );

    expect(query).toHaveBeenCalledWith(
      mocks.locationId,
      mocks.GenericLocationFramesPurgedEvent.payload.cutoff,
      config.limit,
    );
    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.frameObjectKey);
    expect(sleeperWait).toHaveBeenCalledWith(config.interval);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFramesPurgedEvent]);
  });

  test("two frames", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using _ = spyOn(di.Adapters.Facilities.ListExpiredLocationFramesQuery, "execute").mockResolvedValue([
      mocks.frameObjectKey,
      mocks.secondFrameObjectKey,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      handler(mocks.GenericLocationFramesCleanupJob),
    );

    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.frameObjectKey);
    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.secondFrameObjectKey);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFramesPurgedTwoLocationsEvent]);
  });

  test("two frames - one failure", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete")
      .mockResolvedValueOnce(mocks.frameObjectKey)
      .mockImplementationOnce(mocks.throwIntentionalErrorAsync);
    using _ = spyOn(di.Adapters.Facilities.ListExpiredLocationFramesQuery, "execute").mockResolvedValue([
      mocks.frameObjectKey,
      mocks.secondFrameObjectKey,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      handler(mocks.GenericLocationFramesCleanupJob),
    );

    expect(remoteFileStorageDelete).toHaveBeenCalledTimes(2);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFramesPurgedEvent]);
  });

  test("two frames - all failures", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete").mockImplementation(
      mocks.throwIntentionalErrorAsync,
    );
    using _ = spyOn(di.Adapters.Facilities.ListExpiredLocationFramesQuery, "execute").mockResolvedValue([
      mocks.frameObjectKey,
      mocks.secondFrameObjectKey,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      handler(mocks.GenericLocationFramesCleanupJob),
    );

    expect(remoteFileStorageDelete).toHaveBeenCalledTimes(2);
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("no frames", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using _ = spyOn(di.Adapters.Facilities.ListExpiredLocationFramesQuery, "execute").mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      handler(mocks.GenericLocationFramesCleanupJob),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });
});
