import { absoluteUrl, Cookies } from "@bgord/ui";
import type { FacilitySnapshot } from "../../modules/facilities/value-objects/facility-snapshot";
import type { LocationSnapshot } from "../../modules/facilities/value-objects/location-snapshot";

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
  ): Promise<ReadonlyArray<LocationSnapshot>> {
    const BASE = `/api/facilities/${params.facilityId}/locations`;

    const url = absoluteUrl(BASE, request);
    const headers = request ? { cookie: Cookies.extractFrom(request) } : undefined;

    const response = await fetch(url, { headers, credentials: "include" });

    if (!response?.ok) return [];
    return response.json().catch();
  }
}
