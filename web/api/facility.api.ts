import * as bg from "@bgord/ui";
import type { ListFacilityLocationsResult } from "../../modules/facilities/queries/list-facility-locations";
import type { ListLocationFramesResult } from "../../modules/facilities/queries/list-location-frames";
import type { LocationMotionAlarmListItem } from "../../modules/facilities/queries/list-location-motion-alarms";
import type { FacilitySnapshot } from "../../modules/facilities/value-objects/facility-snapshot";

export class Facility {
  static async getList(request: Request | null): Promise<ReadonlyArray<FacilitySnapshot>> {
    return bg.ApiClient.json<ReadonlyArray<FacilitySnapshot>>("/api/facilities/list", request, []);
  }

  static async getLocationList(
    request: Request | null,
    params: { facilityId: string },
  ): Promise<ListFacilityLocationsResult | null> {
    return bg.ApiClient.json<ListFacilityLocationsResult | null>(
      `/api/facilities/${params.facilityId}/locations`,
      request,
      null,
    );
  }

  static async getLocationFrameList(
    request: Request | null,
    params: { facilityId: string; locationId: string },
  ): Promise<ListLocationFramesResult | null> {
    return bg.ApiClient.json<ListLocationFramesResult | null>(
      `/api/facilities/${params.facilityId}/locations/${params.locationId}/frames`,
      request,
      null,
    );
  }

  static async getLocationMotionAlarmList(
    request: Request | null,
    params: { facilityId: string; locationId: string },
  ): Promise<ReadonlyArray<LocationMotionAlarmListItem>> {
    return bg.ApiClient.json<ReadonlyArray<LocationMotionAlarmListItem>>(
      `/api/facilities/${params.facilityId}/locations/${params.locationId}/motion-alarms`,
      request,
      [],
    );
  }
}
