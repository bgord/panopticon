import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";
import { languages } from "+languages";
import * as Preferences from "+preferences";
import type { BootstrapType } from "+infra/bootstrap";
import type { EnvironmentResultType } from "+infra/env";
import { registerProjectors } from "+infra/register-projectors";

export function registerEventHandlers(Env: EnvironmentResultType, { Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  // Projections
  registerProjectors({ Adapters, Tools });

  // Sagas
  new Facilities.Sagas.MotionDetection(
    { EMAIL_FROM: Env.EMAIL_FROM },
    {
      ...deps,
      ...Adapters.Facilities,
      UserContactOHQ: Adapters.Auth.UserContactOHQ,
    },
  );
  new Facilities.Sagas.MotionAlarmEscalator(
    { EMAIL_FROM: Env.EMAIL_FROM },
    {
      ...deps,
      ...Adapters.Facilities,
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
  new Facilities.Policies.FacilitiesEraser({
    ...deps,
    ListFacilitiesForUserQuery: Adapters.Facilities.ListFacilitiesForUserQuery,
    repo: Adapters.Facilities.FacilityRepository,
  });
  new Facilities.Policies.LocationDeleter(deps);
  new Facilities.Policies.LocationCleanupScheduler({
    ...deps,
    ...Adapters.Facilities,
  });
  new Facilities.Policies.PlaygroundCreator(
    { playgroundFacilityName: v.parse(Facilities.VO.FacilityName, "Playground") },
    deps,
  );
  new bg.Preferences.Policies.SetDefaultUserLanguage(languages.fallback, deps);
  new bg.Auth.Policies.EventStreamEraser(deps);
  new bg.Preferences.Policies.ProfileAvatarEraser(Preferences.VO.ProfileAvatar, deps);
}
