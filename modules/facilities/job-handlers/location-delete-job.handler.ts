import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

type Config = { batch: tools.IntegerPositiveType; interval: tools.Duration };

type Dependencies = {
  RemoteFileStorage: bg.RemoteFileStoragePort;
  Sleeper: bg.SleeperPort;
  ListLocationFrameKeysQuery: Facilities.Queries.ListLocationFrameKeys;
  LocationFramesDeleter: Facilities.Ports.LocationFramesDeleter;
};

export const LocationDeleteJobHandler =
  (config: Config, deps: Dependencies) =>
  async (job: Facilities.Jobs.LocationDeleteJobType): Promise<void> => {
    const keys = await deps.ListLocationFrameKeysQuery.execute(job.payload.locationId);

    const batches = tools.batch(keys, config.batch);

    for (const batch of batches) {
      await Promise.all(batch.map((key) => deps.RemoteFileStorage.delete(key)));
      await deps.Sleeper.wait(config.interval);
    }

    await deps.LocationFramesDeleter.execute(job.payload.locationId);
  };
