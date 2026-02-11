import { createAuthAdapters } from "+infra/adapters/auth";
import { createHistoryAdapters } from "+infra/adapters/history";
import { createPreferencesAdapters } from "+infra/adapters/preferences";
import { createSystemAdapters } from "+infra/adapters/system";
import { createEnvironmentLoader } from "+infra/env";
import { createTools } from "+infra/tools";

export async function bootstrap() {
  const EnvironmentLoader = await createEnvironmentLoader();
  const Env = await EnvironmentLoader.load();

  const System = await createSystemAdapters(Env);
  const Tools = createTools(Env, System);
  const deps = { ...System, ...Tools };

  const Auth = createAuthAdapters();
  const History = createHistoryAdapters(deps);
  const Preferences = createPreferencesAdapters();

  return {
    Env,
    Adapters: { Auth, History, Preferences, System },
    Tools,
  };
}

export type BootstrapType = Awaited<ReturnType<typeof bootstrap>>;
