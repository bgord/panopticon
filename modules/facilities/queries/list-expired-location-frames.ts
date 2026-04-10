import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

export interface ListExpiredLocationFrames {
  execute(
    locationId: Facilities.VO.LocationIdType,
    cutoff: tools.TimestampValueType,
    limit: tools.IntegerPositiveType,
  ): Promise<Array<tools.ObjectKeyType>>;
}
