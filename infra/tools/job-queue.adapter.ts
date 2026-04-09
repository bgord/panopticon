import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import type { EnvironmentResultType } from "+infra/env";

type Dependencies = {
  Clock: bg.ClockPort;
  ListExpiredLocationFrames: Facilities.Queries.ListExpiredLocationFrames;
};

type AcceptedJob = Facilities.Jobs.LocationFramesCleanupJobType;

export async function createJobQueue(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Promise<{ JobQueue: bg.JobQueuePort<AcceptedJob>; JobQueueStatsProvider: bg.JobQueueStatsProviderPort }> {
  const store = new bg.JobQueueSqliteStore({ database: ":memory:" });

  const registry = new bg.JobRegistryAdapter<AcceptedJob>({
    [Facilities.Jobs.LOCATION_FRAMES_CLEANUP_JOB]: {
      schema: Facilities.Jobs.LocationFramesCleanupJobSchema,
      retry: new bg.JobRetryPolicyLimitStrategy(tools.Int.nonNegative(3)),
      handler: Facilities.JobHandlers.LocationFramesCleanupJobHandler(deps),
    },
  });

  const JobQueue = new bg.JobQueueAdapter<AcceptedJob>({
    registry,
    enqueuer: new bg.JobEnqueuerSqliteAdapter({ db: store.db, ...deps }),
    claimer: new bg.JobClaimerSqliteAdapter({ db: store.db, ...deps }),
    completer: new bg.JobCompleterSqliteAdapter({ db: store.db }),
    failer: new bg.JobFailerSqliteAdapter({ db: store.db }),
    requeuer: new bg.JobRequeuerSqliteAdapter({ db: store.db, ...deps }),
    serializer: new bg.PayloadSerializerJsonAdapter(),
  });

  return {
    JobQueue: {
      [bg.NodeEnvironmentEnum.local]: JobQueue,
      [bg.NodeEnvironmentEnum.test]: new bg.JobQueueAdapter<AcceptedJob>({
        registry,
        enqueuer: new bg.JobEnqueuerNoopAdapter(),
        claimer: new bg.JobClaimerNoopAdapter(),
        completer: new bg.JobCompleterNoopAdapter(),
        failer: new bg.JobFailerNoopAdapter(),
        requeuer: new bg.JobRequeuerNoopAdapter(),
        serializer: new bg.PayloadSerializerJsonAdapter(),
      }),
      [bg.NodeEnvironmentEnum.staging]: JobQueue,
      [bg.NodeEnvironmentEnum.production]: JobQueue,
    }[Env.type],

    JobQueueStatsProvider: {
      [bg.NodeEnvironmentEnum.local]: new bg.JobQueueStatsProviderNoopAdapter(),
      [bg.NodeEnvironmentEnum.test]: new bg.JobQueueStatsProviderNoopAdapter(),
      [bg.NodeEnvironmentEnum.staging]: new bg.JobQueueStatsProviderNoopAdapter(),
      [bg.NodeEnvironmentEnum.production]: new bg.JobQueueStatsProviderSqliteAdapter(store),
    }[Env.type],
  };
}
