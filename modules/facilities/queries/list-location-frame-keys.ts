import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

export interface ListLocationFrameKeys {
  execute(locationId: Facilities.VO.LocationIdType): Promise<Array<tools.ObjectKeyType>>;
}
