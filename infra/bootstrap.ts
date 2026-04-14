import { createAuthAdapters } from "+infra/adapters/auth";
import { createFacilitiesAdapters } from "+infra/adapters/facilities";
import { createHistoryAdapters } from "+infra/adapters/history";
import { createPreferencesAdapters } from "+infra/adapters/preferences";
import { createSystemAdapters } from "+infra/adapters/system";
import { createEnvironmentLoader } from "+infra/env";
import { createTools } from "+infra/tools";
import { createJobQueue } from "+infra/tools/job-queue.adapter";

export async function bootstrap() {
  const EnvironmentLoader = await createEnvironmentLoader();
  const Env = await EnvironmentLoader.load();

  const System = await createSystemAdapters(Env);
  const Tools = await createTools(Env, System);

  const Auth = createAuthAdapters();
  const History = createHistoryAdapters({ ...System, ...Tools });
  const Preferences = createPreferencesAdapters();
  const Facilities = createFacilitiesAdapters(Env, { ...System, ...Tools });

  const { JobQueue, JobQueueStatsProvider } = await createJobQueue(Env, {
    ...System,
    ...Tools,
    ListExpiredLocationFramesQuery: Facilities.ListExpiredLocationFramesQuery,
    ListLocationFrameKeysQuery: Facilities.ListLocationFrameKeysQuery,
    LocationMotionAlarmsDeleter: Facilities.LocationMotionAlarmsDeleter,
    LocationDeleter: Facilities.LocationDeleter,
  });

  return {
    Env,
    Adapters: { Auth, Facilities, History, Preferences, System },
    Tools: { ...Tools, JobQueue, JobQueueStatsProvider },
  };
}

export type BootstrapType = Awaited<ReturnType<typeof bootstrap>>;
