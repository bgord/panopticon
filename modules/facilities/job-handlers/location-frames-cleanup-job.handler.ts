import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";
import { Location } from "../aggregates/location";
import { LocationFramesPurgedEvent } from "../events/LOCATION_FRAMES_PURGED_EVENT";

type Config = {
  limit: tools.IntegerPositiveType;
  batch: tools.IntegerPositiveType;
  interval: tools.Duration;
};

type Dependencies = {
  EventStore: bg.EventStorePort<Facilities.Events.LocationFramesPurgedEventType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  RemoteFileStorage: bg.RemoteFileStoragePort;
  Sleeper: bg.SleeperPort;
  ListExpiredLocationFramesQuery: Facilities.Queries.ListExpiredLocationFrames;
};

export const LocationFramesCleanupJobHandler =
  (config: Config, deps: Dependencies) =>
  async (job: Facilities.Jobs.LocationFramesCleanupJobType): Promise<void> => {
    const frames = await deps.ListExpiredLocationFramesQuery.execute(
      job.payload.locationId,
      job.payload.cutoff,
      config.limit,
    );

    const batches = tools.batch(frames, config.batch);
    const deleted: Array<tools.ObjectKeyType> = [];

    for (const batch of batches) {
      const report = await Promise.allSettled(batch.map(async (key) => deps.RemoteFileStorage.delete(key)));

      report.forEach((result) => result.status === "fulfilled" && deleted.push(result.value));

      await deps.Sleeper.wait(config.interval);
    }

    if (deleted.length === 0) return;

    const event = bg.event(
      LocationFramesPurgedEvent,
      Location.getStream(job.payload.locationId),
      { keys: deleted, ...job.payload },
      deps,
    );

    await deps.EventStore.save([event]);
  };
