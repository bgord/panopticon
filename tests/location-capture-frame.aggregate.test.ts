import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Location.captureFrame", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path - first", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.captureFrame(mocks.ingestionKeyHash, mocks.T0.ms, mocks.frameObjectKey, mocks.etag.get()),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCapturedEvent]);
  });

  test("happy path - second", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.captureFrame(
        mocks.ingestionKeyHash,
        mocks.secondFrameCaptureTimestamp.ms,
        mocks.secondFrameObjectKey,
        mocks.etag.get(),
      ),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCapturedSecondEvent]);
  });

  test("happy path - second - within tolerance", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.captureFrame(
        mocks.ingestionKeyHash,
        mocks.secondWithinToleranceFrameCaptureTimestamp.ms,
        mocks.secondWithinToleranceObjectKey,
        mocks.etag.get(),
      ),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCapturedSecondWithinToleranceEvent]);
  });

  test("LocationFrameCaptureAuthorization", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    expect(() =>
      location.captureFrame(
        mocks.anotherIngestionKeyHash,
        mocks.T0.ms,
        mocks.frameObjectKey,
        mocks.etag.get(),
      ),
    ).toThrow("location.frame.capture.authorization");
  });

  test("LocationIsArmed - registered", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    expect(() =>
      location.captureFrame(mocks.ingestionKeyHash, mocks.T0.ms, mocks.frameObjectKey, mocks.etag.get()),
    ).toThrow("location.is.armed");
  });

  test("LocationIsArmed - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDisarmedEvent],
      deps,
    );

    expect(() =>
      location.captureFrame(mocks.ingestionKeyHash, mocks.T0.ms, mocks.frameObjectKey, mocks.etag.get()),
    ).toThrow("location.is.armed");
  });

  test("LocationIsArmed - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      deps,
    );

    expect(() =>
      location.captureFrame(mocks.ingestionKeyHash, mocks.T0.ms, mocks.frameObjectKey, mocks.etag.get()),
    ).toThrow("location.is.armed");
  });

  test("LocationFrameCaptureIntervalElapsed - outside tolerance", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ],
      deps,
    );

    expect(() =>
      location.captureFrame(
        mocks.ingestionKeyHash,
        mocks.T0.add(tools.Duration.Minutes(mocks.frameCaptureIntervalMinutes))
          .subtract(Facilities.Aggregates.Location.FRAME_CAPTURE_INTERVAL_TOLERANCE)
          .subtract(tools.Duration.Ms(1)).ms,
        mocks.frameObjectKey,
        mocks.etag.get(),
      ),
    ).toThrow("location.frame.capture.interval.elapsed");
  });
});
