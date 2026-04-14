import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import type { EnvironmentResultType } from "+infra/env";

type Dependencies = {
  EventStore: bg.EventStorePort<Facilities.Events.LocationFramesPurgedEventType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  RemoteFileStorage: bg.RemoteFileStoragePort;
  Sleeper: bg.SleeperPort;
  Mailer: bg.MailerPort;
  ListExpiredLocationFramesQuery: Facilities.Queries.ListExpiredLocationFrames;
  ListLocationFrameKeysQuery: Facilities.Queries.ListLocationFrameKeys;
  LocationMotionAlarmsDeleter: Facilities.Ports.LocationMotionAlarmsDeleter;
  LocationDeleter: Facilities.Ports.LocationDeleter;
};

type AcceptedJob =
  | Facilities.Jobs.LocationFramesCleanupJobType
  | Facilities.Jobs.SendEmailJobType
  | Facilities.Jobs.LocationDeleteJobType;

export async function createJobQueue(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Promise<{ JobQueue: bg.JobQueuePort<AcceptedJob>; JobQueueStatsProvider: bg.JobQueueStatsProviderPort }> {
  const store = new bg.JobQueueSqliteStore({ database: ":memory:" });

  const registry = new bg.JobRegistryAdapter<AcceptedJob>({
    [Facilities.Jobs.LOCATION_FRAMES_CLEANUP_JOB]: {
      schema: Facilities.Jobs.LocationFramesCleanupJobSchema,
      retry: new bg.JobRetryPolicyLimitStrategy(tools.Int.nonNegative(3)),
      handler: Facilities.JobHandlers.LocationFramesCleanupJobHandler(
        { limit: tools.Int.positive(100), batch: tools.Int.positive(5), interval: tools.Duration.Ms(100) },
        deps,
      ),
    },
    [Facilities.Jobs.SEND_EMAIL_JOB]: {
      schema: Facilities.Jobs.SendEmailJobSchema,
      retry: new bg.JobRetryPolicyLimitStrategy(tools.Int.nonNegative(3)),
      handler: Facilities.JobHandlers.SendEmailJobHandler(deps),
    },
    [Facilities.Jobs.LOCATION_DELETE_JOB]: {
      schema: Facilities.Jobs.LocationDeleteJobSchema,
      retry: new bg.JobRetryPolicyLimitStrategy(tools.Int.nonNegative(3)),
      handler: Facilities.JobHandlers.LocationDeleteJobHandler(
        { batch: tools.Int.positive(5), interval: tools.Duration.Ms(100) },
        deps,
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

  return {
    JobQueue: {
      [bg.NodeEnvironmentEnum.local]: JobQueue,
      [bg.NodeEnvironmentEnum.test]: new bg.JobQueueAdapterNoop<AcceptedJob>({ registry }),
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
