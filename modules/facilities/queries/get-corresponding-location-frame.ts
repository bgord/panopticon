import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

export interface GetCorrespondingLocationFrame {
  execute(
    locationId: Facilities.VO.LocationIdType,
    frameCaptureIntervalMinutes: Facilities.VO.FrameCaptureIntervalMinutesType,
    key: tools.ObjectKeyType,
    timestamp: tools.TimestampValueType,
  ): Promise<tools.ObjectKeyType | null>;
}
