import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

class ListExpiredLocationFramesQueryDrizzle implements Facilities.Queries.ListExpiredLocationFrames {
  async execute(_locationId: Facilities.VO.LocationIdType): Promise<Array<tools.ObjectKeyType>> {
    return [];
  }
}

export const ListExpiredLocationFramesQuery = new ListExpiredLocationFramesQueryDrizzle();
