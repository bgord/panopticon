import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { type SUPPORTED_LANGUAGES, SupportedLanguages } from "+languages";
import * as Preferences from "+preferences";
import type { BootstrapType } from "+infra/bootstrap";
import * as Projections from "+infra/projections";

export function registerEventHandlers({ Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  // Projections
  new Projections.HistoryProjector({ ...deps, ...Adapters.History });
  new Projections.PreferencesProjector(deps);
  new Projections.ProfileAvatarsProjector(deps);

  // Sagas
  new Facilities.Sagas.FacilityCleaner({
    ...deps,
    ListFacilityLocationIds: Adapters.Facilities.ListFacilityLocationIds,
    repo: Adapters.Facilities.LocationRepository,
  });

  // Policies
  new Facilities.Policies.LocationCleaner(
    { batch: tools.IntegerPositive.parse(10), interval: tools.Duration.Ms(300) },
    { ...deps, ListLocationFrameKeys: Adapters.Facilities.ListLocationFrameKeys },
  );
  new Preferences.Policies.SetDefaultUserLanguage<typeof SUPPORTED_LANGUAGES>(SupportedLanguages.en, deps);
}
