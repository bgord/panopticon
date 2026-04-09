import type * as tools from "@bgord/tools";
import type * as VO from "+facilities/value-objects";

export interface ListExpiredLocationFrames {
  execute(
    locationId: VO.LocationIdType,
    limit: tools.IntegerPositiveType,
  ): Promise<Array<{ key: tools.ObjectKeyType }>>;
}
