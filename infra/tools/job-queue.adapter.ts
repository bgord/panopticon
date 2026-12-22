import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import type { EnvironmentResultType } from "+infra/env";

type Dependencies = {
  EventStore: bg.EventStorePort<Facilities.Events.LocationFramesPurgedEventType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  RemoteFileStorage: bg.RemoteFileStoragePort;
  Sleeper: bg.SleeperPort;
  Logger: bg.LoggerPort;
  Mailer: bg.MailerPort;
  ListExpiredLocationFramesQuery: Facilities.Queries.ListExpiredLocationFrames;
  ListLocationFrameKeysQuery: Facilities.Queries.ListLocationFrameKeys;
  LocationFramesDeleter: Facilities.Ports.LocationFramesDeleter;
};

type AcceptedJob =
  | Facilities.Jobs.LocationFramesCleanupJobType
  | bg.System.Jobs.SendEmailJobType
  | Facilities.Jobs.LocationDeleteJobType;

const retry = new bg.JobRetryPolicyCompositeStrategy([
  new bg.JobRetryPolicyLimitStrategy(tools.Int.nonNegative(3)),
  new bg.JobRetryPolicyBackoffStrategy(new bg.RetryBackoffLinearStrategy(tools.Duration.Minutes(1))),
]);

export async function createJobQueue(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Promise<{
  JobQueue: bg.JobQueuePort<AcceptedJob>;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  JobQueueStatsProvider: bg.JobQueueStatsProviderPort;
  JobPruner: bg.JobPrunerPort;
}> {
  const store = new bg.JobQueueSqliteStore({
    database: Env.type === bg.NodeEnvironmentEnum.test ? ":memory:" : "jobs.db",
  });
  await new bg.JobRecovererSqliteAdapter({ db: store.db }).recover();

  const JobHandler = new bg.HandlerWithLoggerStrategy(deps);

  const registry = new bg.JobRegistryAdapter<AcceptedJob>({
    [Facilities.Jobs.LOCATION_FRAMES_CLEANUP_JOB]: {
      schema: Facilities.Jobs.LocationFramesCleanupJobSchema,
      retry,
      handler: JobHandler.handle(
        Facilities.JobHandlers.LocationFramesCleanupJobHandler(
          { limit: tools.Int.positive(100), batch: tools.Int.positive(5), interval: tools.Duration.Ms(100) },
          deps,
        ),
      ),
    },
    [bg.System.Jobs.SEND_EMAIL_JOB]: {
      schema: bg.System.Jobs.SendEmailJobSchema,
      retry,
      handler: JobHandler.handle(bg.System.JobHandlers.SendEmailJobHandler(deps)),
    },
    [Facilities.Jobs.LOCATION_DELETE_JOB]: {
      schema: Facilities.Jobs.LocationDeleteJobSchema,
      retry,
      handler: JobHandler.handle(
        Facilities.JobHandlers.LocationDeleteJobHandler(
          { batch: tools.Int.positive(5), interval: tools.Duration.Ms(100) },
          deps,
        ),
      ),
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

  const EnvironmentJobQueue = {
    [bg.NodeEnvironmentEnum.local]: JobQueue,
    [bg.NodeEnvironmentEnum.test]: new bg.JobQueueAdapterNoop<AcceptedJob>({ registry }),
    [bg.NodeEnvironmentEnum.staging]: JobQueue,
    [bg.NodeEnvironmentEnum.production]: JobQueue,
  }[Env.type];

  return {
    JobQueue: EnvironmentJobQueue,
    JobDispatcher: EnvironmentJobQueue,

    JobQueueStatsProvider: {
      [bg.NodeEnvironmentEnum.local]: new bg.JobQueueStatsProviderNoopAdapter(),
      [bg.NodeEnvironmentEnum.test]: new bg.JobQueueStatsProviderNoopAdapter(),
      [bg.NodeEnvironmentEnum.staging]: new bg.JobQueueStatsProviderNoopAdapter(),
      [bg.NodeEnvironmentEnum.production]: new bg.JobQueueStatsProviderSqliteAdapter(store),
    }[Env.type],

    JobPruner: {
      [bg.NodeEnvironmentEnum.local]: new bg.JobPrunerNoopAdapter(),
      [bg.NodeEnvironmentEnum.test]: new bg.JobPrunerNoopAdapter(),
      [bg.NodeEnvironmentEnum.staging]: new bg.JobPrunerNoopAdapter(),
      [bg.NodeEnvironmentEnum.production]: new bg.JobPrunerSqliteAdapter({ db: store.db, ...deps }),
    }[Env.type],
  };
}
