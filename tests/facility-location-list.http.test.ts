import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/facilities/${mocks.facilityId}/locations`;

describe("GET /api/facilities/:facilityId/locations", async () => {
  const di = await bootstrap();
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "GET" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - invalid id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request("/api/facilities/id/locations", { method: "GET" }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("not found", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using __ = spyOn(di.Adapters.Facilities.ListFacilityLocationsQuery, "execute").mockResolvedValue(null);

    const response = await server.request(url, { method: "GET" }, mocks.ip);

    expect(response.status).toEqual(404);
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using __ = spyOn(di.Adapters.Facilities.ListFacilityLocationsQuery, "execute").mockResolvedValue({
      facility: mocks.facility,
      locations: [mocks.location],
    });

    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      facility: mocks.facility,
      locations: [
        {
          ...mocks.location,
          createdAt: tools.DateFormatter.datetime(tools.Timestamp.fromValueSafe(mocks.facility.createdAt)),
        },
      ],
    });
  });
});
