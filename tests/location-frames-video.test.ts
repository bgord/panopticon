/* cSpell:disable */

import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { bootstrap } from "+infra/bootstrap";
import { createServer } from "../server";
import * as mocks from "./mocks";

const url = `/api/digest/facilities/${mocks.facilityId}/locations/${mocks.locationId}/video`;

describe("GET /api/digest/facilities/:facilityId/locations/:locationId/video", async () => {
  const di = await bootstrap();
  const server = createServer(di);

  test("AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(401);
    expect(json).toEqual({ message: bg.ShieldAuthStrategyError.Rejected });
  });

  test("validation - incorrect facility id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/digest/facilities/facilityId/locations/${mocks.locationId}/video`,
      { method: "GET" },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type" });
  });

  test("validation - incorrect location id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/digest/facilities/${mocks.facilityId}/locations/locationId/video`,
      { method: "GET" },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type" });
  });

  test("no facility", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using __ = spyOn(di.Adapters.Facilities.ListFacilityLocationsQuery, "execute").mockResolvedValue(null);

    const response = await server.request(url, { method: "GET" }, mocks.ip);

    expect(response.status).toEqual(404);
  });

  test("no location", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using __ = spyOn(di.Adapters.Facilities.ListFacilityLocationsQuery, "execute").mockResolvedValue({
      facility: mocks.facility,
      locations: [],
    });

    const response = await server.request(url, { method: "GET" }, mocks.ip);

    expect(response.status).toEqual(404);
  });

  test("happy path", async () => {
    // @ts-expect-error Partial access
    using bunSpawn = spyOn(Bun, "spawn").mockReturnValue({ stdout: mocks.stream() });
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using __ = spyOn(di.Adapters.Facilities.ListFacilityLocationsQuery, "execute").mockResolvedValue({
      facility: mocks.facility,
      locations: [mocks.location],
    });

    const response = await server.request(url, { method: "GET" }, mocks.ip);

    expect(response.status).toEqual(200);
    expect(response.headers.get("content-type")).toEqual("video/mp4");
    expect(bunSpawn).toHaveBeenCalledWith(
      [
        "ffmpeg",
        "-framerate",
        "24",
        "-pattern_type",
        "glob",
        "-i",
        `${di.Adapters.System.RemoteFileStorage.root}/users/${mocks.userId}/facility/${mocks.facilityId}/location/${mocks.locationId}/*.webp`,
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-f",
        "mp4",
        "-movflags",
        "frag_keyframe+empty_moov",
        "pipe:1",
      ],
      { stderr: "ignore" },
    );
  });
});
