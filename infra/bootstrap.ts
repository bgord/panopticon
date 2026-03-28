import { createAuthAdapters } from "+infra/adapters/auth";
import { createFacilitiesAdapters } from "+infra/adapters/facilities";
import { createHistoryAdapters } from "+infra/adapters/history";
import { createPreferencesAdapters } from "+infra/adapters/preferences";
import { createSystemAdapters } from "+infra/adapters/system";
import { createEnvironmentLoader } from "+infra/env";
import { createTools } from "+infra/tools";

export async function bootstrap() {
  const EnvironmentLoader = await createEnvironmentLoader();
  const Env = await EnvironmentLoader.load();

  const System = await createSystemAdapters(Env);
  const Tools = await createTools(Env, System);

  const Auth = createAuthAdapters();
  const History = createHistoryAdapters({ ...System, ...Tools });
  const Preferences = createPreferencesAdapters();
  const Facilities = createFacilitiesAdapters({ ...System, ...Tools });

  return {
    Env,
    Adapters: { Auth, Facilities, History, Preferences, System },
    Tools,
  };
}

export type BootstrapType = Awaited<ReturnType<typeof bootstrap>>;
