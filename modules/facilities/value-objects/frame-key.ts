import * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { FacilityIdType } from "./facility-id";
import type { LocationIdType } from "./location-id";

export class FrameKeyFactory {
  static stable(
    userId: Auth.VO.UserIdType,
    facilityId: FacilityIdType,
    locationId: LocationIdType,
    timestamp: tools.Timestamp,
  ): tools.ObjectKeyType {
    const filename = tools.Filename.fromParts(timestamp.ms.toString(), "webp");

    return tools.ObjectKey.parse(
      `users/${userId}/facility/${facilityId}/location/${locationId}/${filename.get()}`,
    );
  }
}
