import { createAuthAdapters } from "+infra/adapters/auth";
import { createFacilitiesAdapters } from "+infra/adapters/facilities";
import { createHistoryAdapters } from "+infra/adapters/history";
import { createPreferencesAdapters } from "+infra/adapters/preferences";
import { createSystemAdapters } from "+infra/adapters/system";
import { createEnvironmentLoader } from "+infra/env";
import { createTools } from "+infra/tools";
import { createJobQueue } from "+infra/tools/job-queue.adapter";
import { createPrerequisites } from "+infra/tools/prerequisites";
import { createShieldAuth } from "+infra/tools/shield-auth.strategy";

export async function bootstrap() {
  const EnvironmentLoader = await createEnvironmentLoader();
  const Env = await EnvironmentLoader.load();

  const System = await createSystemAdapters(Env);
  const Tools = await createTools(Env, System);

  const Auth = createAuthAdapters();
  const History = createHistoryAdapters({ ...System, ...Tools });
  const Preferences = createPreferencesAdapters();
  const Facilities = createFacilitiesAdapters(Env, { ...System, ...Tools });

  const { JobQueue, JobDispatcher, JobQueueStatsProvider, JobPruner } = await createJobQueue(Env, {
    ...System,
    ...Tools,
    ...Facilities,
  });

  return {
    Env,
    Adapters: { Auth, Facilities, History, Preferences, System },
    Tools: {
      ...Tools,
      Prerequisites: createPrerequisites(Env, { ...System, ...Tools, JobQueueStatsProvider }),
      Auth: createShieldAuth(Env, { ...System, ...Tools, JobDispatcher }),
      JobQueue,
      JobDispatcher,
      JobQueueStatsProvider,
      JobPruner,
    },
  };
}

export type BootstrapType = Awaited<ReturnType<typeof bootstrap>>;
