import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/ingest/facilities/${mocks.facilityId}/locations/${mocks.locationId}/frame-capture`;

const form = new FormData();
form.append("file", mocks.png);
form.append("ingestionKey", mocks.ingestionKeyRaw);
form.append("timestamp", mocks.T0.ms.toString());

const temporary = tools.Filename.fromString(`${mocks.temporaryFileId}.png`);

const inspection = {
  width: v.parse(tools.ImageWidth, 100),
  height: v.parse(tools.ImageHeight, 100),
  mime: tools.Mimes.png.mime,
  size: tools.Size.fromKb(100),
};

describe("POST /api/ingest/facilities/:facilityId/locations/:locationId/frame-capture", async () => {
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

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("validation - incorrect location id", async () => {
    const response = await server.request(
      `/api/ingest/facilities/${mocks.facilityId}/locations/id/frame-capture`,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("validation - timestamp - invalid", async () => {
    const form = new FormData();
    form.append("file", mocks.png);
    form.append("ingestionKey", mocks.ingestionKeyRaw);
    form.append("timestamp", "abc");

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "timestamp.type");
  });

  test("validation - ingestion key - invalid", async () => {
    const form = new FormData();
    form.append("file", mocks.png);
    form.append("ingestionKey", "abc");
    form.append("timestamp", mocks.T0.ms.toString());

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "hash.value.invalid.hex");
  });

  test("validation - file - extension", async () => {
    const form = new FormData();
    form.append("file", mocks.fileWithoutExtension);
    form.append("ingestionKey", mocks.ingestionKeyRaw);
    form.append("timestamp", mocks.T0.ms.toString());

    const response = await server.request(
      url,
      { method: "POST", headers: mocks.revisionHeaders(), body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "extension.type");
  });

  test("LocationFrameCaptureAuthorization - draft", async () => {
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([]));

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders() }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "location.frame.capture.authorization");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("LocationFrameCaptureAuthorization - different", async () => {
    const form = new FormData();
    form.append("file", mocks.png);
    form.append("ingestionKey", mocks.anotherIngestionKeyRaw);
    form.append("timestamp", mocks.T0.ms.toString());

    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericLocationRegisteredEvent]));

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(1) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "location.frame.capture.authorization");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("LocationIsArmed - registered", async () => {
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericLocationRegisteredEvent]));

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(1) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "location.is.armed");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("LocationIsArmed - disarmed", async () => {
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDisarmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(3) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "location.is.armed");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("LocationIsArmed - disarmed during upload", async () => {
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent])
        .mockResolvedValueOnce([
          mocks.GenericLocationRegisteredEvent,
          mocks.GenericLocationArmedEvent,
          mocks.GenericLocationDisarmedEvent,
        ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "location.is.armed");
    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.frameObjectKey);
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("LocationIsArmed - deleted", async () => {
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationDeletedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "location.is.armed");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("LocationFrameCaptureIntervalElapsed", async () => {
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(3) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "location.frame.capture.interval.elapsed");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("LocationFrameCaptureIntervalElapsed - outside tolerance", async () => {
    const outsideToleranceTimestamp = mocks.T0.add(tools.Duration.Minutes(mocks.frameCaptureIntervalMinutes))
      .subtract(Facilities.Aggregates.Location.FRAME_CAPTURE_INTERVAL_TOLERANCE)
      .subtract(tools.Duration.Ms(1));

    const form = new FormData();
    form.append("file", mocks.png);
    form.append("ingestionKey", mocks.ingestionKeyRaw);
    form.append("timestamp", outsideToleranceTimestamp.ms.toString());

    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(3) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "location.frame.capture.interval.elapsed");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("FrameConstraints - maxSide - width", async () => {
    const width = v.parse(tools.ImageWidth, 4100);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, width });

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "frame.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("FrameConstraints - maxSide - height", async () => {
    const height = v.parse(tools.ImageHeight, 4100);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, height });

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "frame.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("FrameConstraints - size", async () => {
    const size = tools.Size.fromMB(100);
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, size });

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "frame.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("FrameConstraints - mime", async () => {
    const mime = tools.Mimes.text.mime;
    using temporaryFileWrite = spyOn(di.Adapters.System.TemporaryFile, "write");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.temporaryFileId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(ids.generate());
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect")).mockResolvedValue({ ...inspection, mime });

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "frame.constraints");
    expect(temporaryFileWrite).toHaveBeenCalledWith(temporary, mocks.png);
    expect(temporaryFileCleanup).toHaveBeenCalledWith(temporary);
  });

  test("EventStore - save - error", async () => {
    using remoteFileStorageDelete = spyOn(di.Adapters.System.RemoteFileStorage, "delete");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );
    spies.use(spyOn(di.Tools.EventStore, "save")).mockImplementation(mocks.throwIntentionalErrorAsync);

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    expect(response.status).toEqual(500);
    expect(remoteFileStorageDelete).toHaveBeenCalledWith(mocks.frameObjectKey);
  });

  test("revision mismatch", async () => {
    const width = v.parse(tools.ImageWidth, 4000);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({ ...inspection, width }));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(99) }, body: form },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 412, "revision.mismatch");
  });

  test("happy path - max width", async () => {
    const width = v.parse(tools.ImageWidth, 4000);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({ ...inspection, width }));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameCapturedEvent]);
  });

  test("happy path - max height", async () => {
    const height = v.parse(tools.ImageHeight, 4000);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue({ ...inspection, height }));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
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
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error Asymmetric matcher
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStoragePutFromPath).toHaveBeenCalledWith({
      key: mocks.frameObjectKey,
      // @ts-expect-error Asymmetric matcher
      path: expect.any(tools.FilePathAbsolute),
    });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameCapturedEvent]);
    expect(temporaryFileCleanup.mock.calls[0]?.[0].get()).toEqual(expect.stringContaining(".webp"));
  });

  test("happy path - second frame", async () => {
    const form = new FormData();
    form.append("file", mocks.png);
    form.append("ingestionKey", mocks.ingestionKeyRaw);
    form.append("timestamp", mocks.secondFrameCaptureTimestamp.ms.toString());

    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using imageProcessorProcess = spyOn(di.Adapters.System.ImageProcessor, "process");
    using remoteFileStoragePutFromPath = spyOn(di.Adapters.System.RemoteFileStorage, "putFromPath");
    using temporaryFileCleanup = spyOn(di.Adapters.System.TemporaryFile, "cleanup");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(2) }, body: form },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(imageProcessorProcess).toHaveBeenCalledWith({
      maxSide: 1024,
      strategy: "in_place",
      to: "webp",
      // @ts-expect-error Asymmetric matcher
      input: expect.any(tools.FilePathAbsolute),
    });
    expect(remoteFileStoragePutFromPath).toHaveBeenCalledWith({
      key: mocks.secondFrameObjectKey,
      // @ts-expect-error Asymmetric matcher
      path: expect.any(tools.FilePathAbsolute),
    });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameCapturedSecondEvent]);
    expect(temporaryFileCleanup.mock.calls[0]?.[0].get()).toEqual(expect.stringContaining(".webp"));
  });

  test("happy path - second frame - within tolerance", async () => {
    const form = new FormData();
    form.append("file", mocks.png);
    form.append("ingestionKey", mocks.ingestionKeyRaw);
    form.append("timestamp", mocks.secondWithinToleranceFrameCaptureTimestamp.ms.toString());

    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using remoteFileStoragePutFromPath = spyOn(di.Adapters.System.RemoteFileStorage, "putFromPath");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.ImageInfo, "inspect").mockResolvedValue(inspection));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "POST", headers: { ...mocks.correlationIdAndRevisionHeaders(3) }, body: form },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(remoteFileStoragePutFromPath).toHaveBeenCalledWith({
      key: mocks.secondWithinToleranceObjectKey,
      // @ts-expect-error Asymmetric matcher
      path: expect.any(tools.FilePathAbsolute),
    });
    expect(eventStoreSave).toHaveBeenCalledWith([
      mocks.GenericLocationFrameCapturedSecondWithinToleranceEvent,
    ]);
  });
});
