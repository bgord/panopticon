import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

export interface GetCorrespondingLocationFrame {
  execute(
    locationId: Facilities.VO.LocationIdType,
    key: tools.ObjectKeyType,
    minTimestamp: tools.TimestampValueType,
    maxTimestamp: tools.TimestampValueType,
  ): Promise<tools.ObjectKeyType | null>;
}
