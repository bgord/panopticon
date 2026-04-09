import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

type Config = {
  limit: tools.IntegerPositiveType;
  batch: tools.IntegerPositiveType;
  interval: tools.Duration;
};

type Dependencies = {
  EventStore: bg.EventStorePort<Facilities.Events.LocationFramesPurgedEventType>;
  RemoteFileStorage: bg.RemoteFileStoragePort;
  Sleeper: bg.SleeperPort;
  ListExpiredLocationFrames: Facilities.Queries.ListExpiredLocationFrames;
};

export const LocationFramesCleanupJobHandler =
  (config: Config, deps: Dependencies) =>
  async (job: Facilities.Jobs.LocationFramesCleanupJobType): Promise<void> => {
    const frames = await deps.ListExpiredLocationFrames.execute(job.payload.locationId, config.limit);

    const deleted: Array<tools.ObjectKeyType> = [];

    const batches = tools.batch(frames, config.batch);

    for (const batch of batches) {
      const report = await Promise.allSettled(
        batch.map(async (frame) => deps.RemoteFileStorage.delete(frame.key)),
      );

      report.forEach((result) => result.status === "fulfilled" && deleted.push(result.value));

      await deps.Sleeper.wait(config.interval);
    }
  };
