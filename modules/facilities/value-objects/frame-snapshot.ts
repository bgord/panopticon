import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

export type FrameSnapshot = {
  key: tools.ObjectKeyType;
  locationId: Facilities.VO.LocationIdType;
  facilityId: Facilities.VO.FacilityIdType;
  etag: bg.HashValueType;
  capturedAt: tools.TimestampValueType;
};
