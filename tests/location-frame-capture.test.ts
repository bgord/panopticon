import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/facilities/${mocks.facilityId}/locations/${mocks.locationId}/frame-capture`;
const boundary = "----bun-test-boundary";
const content = [
  `--${boundary}`,
  'Content-Disposition: form-data; name="file"; filename="image.png"',
  "Content-Type: image/png",
  "",
  "dummy-content",
  `--${boundary}--`,
  "",
].join("\r\n");
const form = { "Content-Type": `multipart/form-data; boundary=${boundary}` };
const file = new TextEncoder().encode(content);

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(403);
    expect(json).toEqual({ message: bg.ShieldAuthError.message, _known: true });
  });

  test("validation - incorrect facility id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/facilities/id/locations/${mocks.locationId}/frame-capture`,
      { method: "POST", headers: { ...mocks.revisionHeaders(), ...form }, body: file },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "payload.invalid.error", _known: true });
  });

  test("validation - incorrect location id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/facilities/${mocks.facilityId}/locations/id/frame-capture`,
      { method: "POST", headers: { ...mocks.revisionHeaders(), ...form }, body: file },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "payload.invalid.error", _known: true });
  });

  test("validation - empty payload", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(url, { method: "POST" }, mocks.ip);

    expect(response.status).toEqual(500);
  });

  test("FrameConstraints - maxSide - width", async () => {
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({
        width: tools.ImageWidth.parse(4100),
        height: tools.ImageHeight.parse(100),
        mime: tools.Mimes.png.mime,
        size: tools.Size.fromKb(100),
      }),
    );
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.revisionHeaders(), ...form }, body: file },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 400, "frame.constraints");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(temporaryFileCleanup.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
  });

  test("FrameConstraints - maxSide - height", async () => {
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({
        width: tools.ImageWidth.parse(100),
        height: tools.ImageHeight.parse(4100),
        mime: tools.Mimes.png.mime,
        size: tools.Size.fromKb(100),
      }),
    );
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.revisionHeaders(), ...form }, body: file },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 400, "frame.constraints");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(temporaryFileCleanup.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
  });

  test("FrameConstraints - size", async () => {
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({
        width: tools.ImageWidth.parse(100),
        height: tools.ImageHeight.parse(100),
        mime: tools.Mimes.png.mime,
        size: tools.Size.fromMB(100),
      }),
    );
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.revisionHeaders(), ...form }, body: file },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 400, "frame.constraints");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(temporaryFileCleanup.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
  });

  test("FrameConstraints - mime", async () => {
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({
        width: tools.ImageWidth.parse(100),
        height: tools.ImageHeight.parse(100),
        mime: tools.Mimes.text.mime,
        size: tools.Size.fromKb(100),
      }),
    );
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.revisionHeaders(), ...form }, body: file },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 400, "frame.constraints");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(temporaryFileCleanup.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
  });
});
