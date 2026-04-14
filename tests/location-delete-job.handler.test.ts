import { describe, expect, jest, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

const interval = tools.Duration.Ms(100);

describe("LocationDeleteJobHandler", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const handler = Facilities.JobHandlers.LocationDeleteJobHandler(
    { batch: tools.Int.positive(1), interval },
    {
      ...di.Adapters.System,
      ...di.Tools,
      ListLocationFrameKeysQuery: di.Adapters.Facilities.ListLocationFrameKeysQuery,
      LocationMotionAlarmsDeleter: di.Adapters.Facilities.LocationMotionAlarmsDeleter,
      LocationDeleter: di.Adapters.Facilities.LocationDeleter,
    },
  );

  test("onLocationDeletedEvent - one batch", async () => {
    using _ = spyOn(di.Adapters.Facilities.ListLocationFrameKeysQuery, "execute").mockResolvedValue([
      mocks.frameObjectKey,
    ]);
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using sleeperWait = spyOn(di.Adapters.System.Sleeper, "wait");
    using locationDeleter = spyOn(di.Adapters.Facilities.LocationDeleter, "execute").mockImplementation(
      jest.fn(),
    );
    using locationMotionAlarmsDeleter = spyOn(
      di.Adapters.Facilities.LocationMotionAlarmsDeleter,
      "execute",
    ).mockImplementation(jest.fn());

    await handler(mocks.GenericLocationDeleteJob);

    expect(locationDeleter).toHaveBeenCalledWith(mocks.locationId);
    expect(locationMotionAlarmsDeleter).toHaveBeenCalledWith(mocks.locationId);
    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.frameObjectKey);
    expect(sleeperWait).toHaveBeenCalledWith(interval);
  });

  test("onLocationDeletedEvent - two batches", async () => {
    using _ = spyOn(di.Adapters.Facilities.ListLocationFrameKeysQuery, "execute").mockResolvedValue([
      mocks.frameObjectKey,
      mocks.secondframeObjectKey,
    ]);
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using sleeperWait = spyOn(di.Adapters.System.Sleeper, "wait");
    using locationDeleter = spyOn(di.Adapters.Facilities.LocationDeleter, "execute").mockImplementation(
      jest.fn(),
    );
    using locationMotionAlarmsDeleter = spyOn(
      di.Adapters.Facilities.LocationMotionAlarmsDeleter,
      "execute",
    ).mockImplementation(jest.fn());

    await handler(mocks.GenericLocationDeleteJob);

    expect(locationDeleter).toHaveBeenCalledWith(mocks.locationId);
    expect(locationMotionAlarmsDeleter).toHaveBeenCalledWith(mocks.locationId);
    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.frameObjectKey);
    expect(sleeperWait).toHaveBeenCalledWith(interval);
    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.secondframeObjectKey);
    expect(sleeperWait).toHaveBeenCalledWith(interval);
    expect(sleeperWait).toHaveBeenCalledTimes(2);
  });
});
