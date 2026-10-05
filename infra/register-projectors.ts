import type { BootstrapType } from "+infra/bootstrap";
import * as Projections from "+infra/projections";

export function registerProjectors({ Adapters, Tools }: Pick<BootstrapType, "Adapters" | "Tools">) {
  const deps = { ...Adapters.System, ...Tools };

  new Projections.HistoryProjector({ ...deps, ...Adapters.History });
  new Projections.PreferencesProjector(deps);
  new Projections.ProfileAvatarsProjector(deps);
  new Projections.FacilityProjector(deps);
  new Projections.LocationProjector(deps);
  new Projections.LocationFrameProjector(deps);
  new Projections.MotionAlarmProjector(deps);
  new Projections.LocationAlarmSettingsProjector(deps);
}
