import { describe, expect, spyOn, test } from "bun:test";
import { bootstrap } from "+infra/bootstrap";
import { createServer } from "../server";
import * as mocks from "./mocks";

const url = `/api/ingest/facilities/${mocks.facilityId}/locations/${mocks.locationId}/config`;

describe(`GET ${url}`, async () => {
  const di = await bootstrap();
  const server = createServer(di);

  test("validation - invalid facility id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/ingest/facilities/id/locations/${mocks.locationId}/config`,
      { method: "GET" },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - invalid location id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/ingest/facilities/${mocks.facilityId}/locations/id/config`,
      { method: "GET" },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - missing ingestion key", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "hash.value.type", _known: true });
  });

  test("validation - invalid ingestion key", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(`${url}?ingestionKey=abc`, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "hash.value.invalid.hex", _known: true });
  });

  test("not found", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using __ = spyOn(di.Adapters.Facilities.GetLocationConfigurationQuery, "execute").mockResolvedValue(null);

    const response = await server.request(
      `${url}?ingestionKey=${mocks.ingestionKeyRaw}`,
      { method: "GET" },
      mocks.ip,
    );

    expect(response.status).toEqual(404);
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using __ = spyOn(di.Adapters.Facilities.GetLocationConfigurationQuery, "execute").mockResolvedValue(
      mocks.location,
    );

    const response = await server.request(
      `${url}?ingestionKey=${mocks.ingestionKeyRaw}`,
      { method: "GET" },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual(mocks.location);
  });
});
