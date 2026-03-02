import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

class ListLocationFrameKeysDrizzle implements Facilities.Queries.ListLocationFrameKeys {
  async execute(_locationId: Facilities.VO.LocationIdType): Promise<Array<tools.ObjectKeyType>> {
    return [];
  }
}

export const ListLocationFrameKeys = new ListLocationFrameKeysDrizzle();
