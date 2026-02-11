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

  // Policies
  new Preferences.Policies.SetDefaultUserLanguage<typeof SUPPORTED_LANGUAGES>(SupportedLanguages.en, deps);
}
