import type * as Facilities from "+facilities";

type Dependencies = { ListExpiredLocationFrames: Facilities.Queries.ListExpiredLocationFrames };

export const LocationFramesCleanupJobHandler =
  (deps: Dependencies) =>
  async (job: Facilities.Jobs.LocationFramesCleanupJobType): Promise<void> => {};
