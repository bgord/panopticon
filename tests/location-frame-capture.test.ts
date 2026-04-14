import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/ingest/facilities/${mocks.facilityId}/locations/${mocks.locationId}/frame-capture`;

const png = new File(["image"], "image.png");

const form = new FormData();
form.append("file", png);
form.append("ingestionKey", mocks.ingestionKeyRaw);
form.append("timestamp", mocks.T0.ms.toString());

const inspection = {
  width: v.parse(tools.ImageWidth, 100),
  height: v.parse(tools.ImageHeight, 100),
  mime: tools.Mimes.png.mime,
  size: tools.Size.fromKb(100),
};

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - incorrect facility id", async () => {
    const response = await server.request(
      `/api/ingest/facilities/id/locations/${mocks.locationId}/frame-capture`,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - incorrect location id", async () => {
    const response = await server.request(
      `/api/ingest/facilities/${mocks.facilityId}/locations/id/frame-capture`,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - empty payload", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);

    expect(response.status).toEqual(500);
  });

  test("validation - timestamp - invalid", async () => {
    const form = new FormData();
    form.append("file", png);
    form.append("ingestionKey", mocks.ingestionKeyRaw);
    form.append("timestamp", "abc");

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "timestamp.invalid", _known: true });
  });

  test("validation - ingestion key - invalid", async () => {
    const form = new FormData();
    form.append("file", png);
    form.append("ingestionKey", "abc");
    form.append("timestamp", mocks.T0.ms.toString());

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "hash.value.invalid.hex", _known: true });
  });

  test("FrameConstraints - maxSide - width", async () => {
    const width = v.parse(tools.ImageWidth, 4100);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using _ = spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({ ...inspection, width });

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.revisionHeaders() }, body: form },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 400, "frame.constraints");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(temporaryFileCleanup.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
  });

  test("FrameConstraints - maxSide - height", async () => {
    const height = v.parse(tools.ImageHeight, 4100);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using _ = spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({ ...inspection, height });

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 400, "frame.constraints");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(temporaryFileCleanup.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
  });

  test("FrameConstraints - size", async () => {
    const size = tools.Size.fromMB(100);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using _ = spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({ ...inspection, size });

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 400, "frame.constraints");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(temporaryFileCleanup.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
  });

  test("FrameConstraints - mime", async () => {
    const mime = tools.Mimes.text.mime;
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using _ = spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({ ...inspection, mime });

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 400, "frame.constraints");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(temporaryFileCleanup.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
  });

  test("LocationFrameCaptureAuthorization - draft", async () => {
    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([]));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "location.frame.capture.authorization");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStorageDelete).toHaveBeenCalled();
  });

  test("LocationFrameCaptureAuthorization - different", async () => {
    const form = new FormData();
    form.append("file", png);
    form.append("ingestionKey", mocks.anotherIngestionKeyRaw);
    form.append("timestamp", mocks.T0.ms.toString());

    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericLocationRegisteredEvent]));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(1), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "location.frame.capture.authorization");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStorageDelete.mock.calls[0]?.[0]).toEqual(mocks.frameObjectKey);
  });

  test("LocationIsArmed - registered", async () => {
    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericLocationRegisteredEvent]));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(1), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    testcases.assertInvariantError(response, 403, "location.is.armed");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStorageDelete.mock.calls[0]?.[0]).toEqual(mocks.frameObjectKey);
  });

  test("LocationIsArmed - disarmed", async () => {
    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDisarmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(3), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    testcases.assertInvariantError(response, 403, "location.is.armed");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStorageDelete.mock.calls[0]?.[0]).toEqual(mocks.frameObjectKey);
  });

  test("LocationIsArmed - deleted", async () => {
    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationDeletedEvent,
      ]),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(2), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    testcases.assertInvariantError(response, 403, "location.is.armed");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStorageDelete.mock.calls[0]?.[0]).toEqual(mocks.frameObjectKey);
  });

  test("LocationFrameCaptureIntervalElapsed", async () => {
    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ]),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(3), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    testcases.assertInvariantError(response, 403, "location.frame.capture.interval.elapsed");
    expect(temporaryFileWrite.mock.calls?.[0]?.[0].get()).toEqual(`${mocks.locationId}.png`);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStorageDelete.mock.calls[0]?.[0]).toEqual(mocks.frameObjectKey);
  });

  test("happy path - max height", async () => {
    const height = v.parse(tools.ImageHeight, 4000);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({ ...inspection, height }));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(2), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameCapturedEvent]);
  });

  test("happy path - max width", async () => {
    const width = v.parse(tools.ImageWidth, 4000);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({ ...inspection, width }));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(2), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameCapturedEvent]);
  });

  test("happy path - first frame", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStoragePutFromPath = spyOn(di.Adapters.System.RemoteFileStorage, "putFromPath");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(2), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStoragePutFromPath).toHaveBeenCalledWith({
      key: mocks.frameObjectKey,
      // @ts-expect-error
      path: expect.any(tools.FilePathAbsolute),
    });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameCapturedEvent]);
    expect(temporaryFileCleanup.mock.calls[0]?.[0].get()).toEqual(expect.stringContaining(".webp"));
  });

  test("happy path - second frame", async () => {
    const form = new FormData();
    form.append("file", png);
    form.append("ingestionKey", mocks.ingestionKeyRaw);
    form.append("timestamp", mocks.secondFrameCaptureTimestamp.ms.toString());

    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStoragePutFromPath = spyOn(di.Adapters.System.RemoteFileStorage, "putFromPath");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: { ...mocks.revisionHeaders(2), ...mocks.correlationIdHeaders },
        body: form,
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStoragePutFromPath).toHaveBeenCalledWith({
      key: mocks.secondframeObjectKey,
      // @ts-expect-error
      path: expect.any(tools.FilePathAbsolute),
    });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameCapturedSecondEvent]);
    expect(temporaryFileCleanup.mock.calls[0]?.[0].get()).toEqual(expect.stringContaining(".webp"));
  });
});
