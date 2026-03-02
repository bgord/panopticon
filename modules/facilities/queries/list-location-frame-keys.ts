import type * as tools from "@bgord/tools";
import type * as VO from "+facilities/value-objects";

export interface ListLocationFrameKeys {
  execute(locationId: VO.LocationIdType): Promise<Array<tools.ObjectKeyType>>;
}
