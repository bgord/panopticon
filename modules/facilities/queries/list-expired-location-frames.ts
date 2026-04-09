import type * as tools from "@bgord/tools";
import type * as VO from "+facilities/value-objects";

export interface ListExpiredLocationFrames {
  execute(
    locationId: VO.LocationIdType,
    cutoff: tools.TimestampValueType,
    limit: tools.IntegerPositiveType,
  ): Promise<Array<tools.ObjectKeyType>>;
}
