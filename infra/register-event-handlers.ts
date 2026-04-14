import * as tools from "@bgord/tools";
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

  // Sagas
  new Facilities.Sagas.MotionDetection(
    {
      motionDetectionSimilarityThreshold: v.parse(Facilities.VO.MotionDetectionSimilarityThreshold, 50),
      EMAIL_FROM: Env.EMAIL_FROM,
    },
    {
      ...deps,
      JobDispatcher: Tools.JobQueue,
      UserContactOHQ: Adapters.Auth.UserContactOHQ,
      GetCorrespondingLocationFrameQuery: Adapters.Facilities.GetCorrespondingLocationFrameQuery,
      GetLocationOwnerQuery: Adapters.Facilities.GetLocationOwnerQuery,
      MotionDetector: Adapters.Facilities.MotionDetector,
    },
  );

  // Policies
  new Facilities.Policies.FacilityDeleter({
    ...deps,
    ListFacilityLocationIdsQuery: Adapters.Facilities.ListFacilityLocationIdsQuery,
    repo: Adapters.Facilities.LocationRepository,
  });
  new Facilities.Policies.LocationDeleter(
    { batch: tools.Int.positive(10), interval: tools.Duration.Ms(300) },
    { ...deps, ListLocationFrameKeysQuery: Adapters.Facilities.ListLocationFrameKeysQuery },
  );
  new Facilities.Policies.LocationCleanupScheduler({
    ...deps,
    JobDispatcher: Tools.JobQueue,
    ListArmedLocationsRetentionsQuery: Adapters.Facilities.ListArmedLocationsRetentionsQuery,
  });
  new Preferences.Policies.SetDefaultUserLanguage(languages.fallback, deps);
}
