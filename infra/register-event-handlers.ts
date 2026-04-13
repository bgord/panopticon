import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { languages } from "+languages";
import * as Preferences from "+preferences";
import type { BootstrapType } from "+infra/bootstrap";
import * as Projections from "+infra/projections";

export function registerEventHandlers({ Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  // Projections
  new Projections.HistoryProjector({ ...deps, ...Adapters.History });
  new Projections.PreferencesProjector(deps);
  new Projections.ProfileAvatarsProjector(deps);
  new Projections.FacilityProjector(deps);
  new Projections.LocationProjector(deps);
  new Projections.LocationFrameProjector(deps);

  // Sagas
  new Facilities.Sagas.MotionDetection({
    ...deps,
    GetCorrespondingLocationFrameQuery: Adapters.Facilities.GetCorrespondingLocationFrameQuery,
  });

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
    ListArmedLocationsRetentionsQuery: Adapters.Facilities.ListArmedLocationsRetentionsQuery,
  });
  new Preferences.Policies.SetDefaultUserLanguage(languages.fallback, deps);
}
