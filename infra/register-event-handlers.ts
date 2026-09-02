import * as v from "valibot";
import * as Facilities from "+facilities";
import { languages } from "+languages";
import * as Preferences from "+preferences";
import type { BootstrapType } from "+infra/bootstrap";
import type { EnvironmentResultType } from "+infra/env";
import * as Projections from "+infra/projections";

export function registerEventHandlers(Env: EnvironmentResultType, { Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  // Projections
  new Projections.HistoryProjector({ ...deps, ...Adapters.History });
  new Projections.PreferencesProjector(deps);
  new Projections.ProfileAvatarsProjector(deps);
  new Projections.FacilityProjector(deps);
  new Projections.LocationProjector(deps);
  new Projections.LocationFrameProjector(deps);
  new Projections.MotionAlarmProjector(deps);
  new Projections.LocationAlarmSettingsProjector(deps);

  // Sagas
  new Facilities.Sagas.MotionDetection(
    { EMAIL_FROM: Env.EMAIL_FROM },
    {
      ...deps,
      ...Adapters.Facilities,
      JobDispatcher: Tools.JobQueue,
      UserContactOHQ: Adapters.Auth.UserContactOHQ,
    },
  );
  new Facilities.Sagas.MotionAlarmEscalator(
    { EMAIL_FROM: Env.EMAIL_FROM },
    {
      ...deps,
      ...Adapters.Facilities,
      JobDispatcher: Tools.JobQueue,
      UserContactOHQ: Adapters.Auth.UserContactOHQ,
    },
  );

  // Policies
  new Facilities.Policies.LocationAlarmSettingsCreator(deps);
  new Facilities.Policies.FacilityDeleter({
    ...deps,
    ListFacilityLocationIdsQuery: Adapters.Facilities.ListFacilityLocationIdsQuery,
    repo: Adapters.Facilities.LocationRepository,
  });
  new Facilities.Policies.LocationDeleter(deps);
  new Facilities.Policies.LocationCleanupScheduler({
    ...deps,
    ...Adapters.Facilities,
    JobDispatcher: Tools.JobQueue,
  });
  new Facilities.Policies.PlaygroundCreator(
    { playgroundFacilityName: v.parse(Facilities.VO.FacilityName, "Playground") },
    deps,
  );
  new Preferences.Policies.SetDefaultUserLanguage(languages.fallback, deps);
  new Preferences.Policies.ProfileAvatarEraser(deps);
}
