import { absoluteUrl, Cookies } from "@bgord/ui";
import type { ListFacilityLocationsResult } from "../../modules/facilities/queries/list-facility-locations";
import type { ListLocationFramesResult } from "../../modules/facilities/queries/list-location-frames";
import type { FacilitySnapshot } from "../../modules/facilities/value-objects/facility-snapshot";
import type { MotionAlarmSnapshot } from "../../modules/facilities/value-objects/motion-alarm-snapshot";

export class Facility {
  static async getList(request: Request | null): Promise<ReadonlyArray<FacilitySnapshot>> {
    const BASE = "/api/facilities/list";

    const url = absoluteUrl(BASE, request);
    const headers = request ? { cookie: Cookies.extractFrom(request) } : undefined;

    const response = await fetch(url, { headers, credentials: "include" });

    if (!response?.ok) return [];
    return response.json().catch();
  }

  static async getLocationList(
    request: Request | null,
    params: { facilityId: string },
  ): Promise<ListFacilityLocationsResult | null> {
    const BASE = `/api/facilities/${params.facilityId}/locations`;

    const url = absoluteUrl(BASE, request);
    const headers = request ? { cookie: Cookies.extractFrom(request) } : undefined;

    const response = await fetch(url, { headers, credentials: "include" });

    if (!response?.ok) return null;
    return response.json().catch();
  }

  static async getLocationFrameList(
    request: Request | null,
    params: { facilityId: string; locationId: string },
  ): Promise<ListLocationFramesResult | null> {
    const BASE = `/api/facilities/${params.facilityId}/locations/${params.locationId}/frames`;

    const url = absoluteUrl(BASE, request);
    const headers = request ? { cookie: Cookies.extractFrom(request) } : undefined;

    const response = await fetch(url, { headers, credentials: "include" });

    if (!response?.ok) return null;
    return response.json().catch();
  }

  static async getLocationMotionAlarmList(
    request: Request | null,
    params: { facilityId: string; locationId: string },
  ): Promise<ReadonlyArray<MotionAlarmSnapshot>> {
    const BASE = `/api/facilities/${params.facilityId}/locations/${params.locationId}/motion-alarms`;

    const url = absoluteUrl(BASE, request);
    const headers = request ? { cookie: Cookies.extractFrom(request) } : undefined;

    const response = await fetch(url, { headers, credentials: "include" });

    if (!response?.ok) return [];
    return response.json().catch();
  }
}
