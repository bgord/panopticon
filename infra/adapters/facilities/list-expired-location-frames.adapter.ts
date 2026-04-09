import type * as Facilities from "+facilities";

class ListExpiredLocationFramesQueryDrizzle implements Facilities.Queries.ListExpiredLocationFrames {
  async execute(_locationId: Facilities.VO.LocationIdType) {
    return [];
  }
}

export const ListExpiredLocationFramesQuery = new ListExpiredLocationFramesQueryDrizzle();
