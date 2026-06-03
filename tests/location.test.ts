import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Location", async () => {
  const di = await bootstrap();

  test("build new aggregate", () => {
    const location = Facilities.Aggregates.Location.build(mocks.locationId, [], di.Adapters.System);

    expect(location.pullEvents()).toEqual([]);
  });

  test("register", async () => {
    using _ = spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision);

    await bg.CorrelationStorage.run(mocks.correlationId, () => {
      const location = Facilities.Aggregates.Location.register(
        mocks.locationId,
        mocks.locationName,
        mocks.facilityId,
        mocks.ingestionKeyHash,
        mocks.userId,
        di.Adapters.System,
      );

      expect(location.pullEvents()).toEqual([mocks.GenericLocationRegisteredEvent]);
    });
  });

  test("changeFrameCaptureInterval - registered", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.changeFrameCaptureInterval(mocks.anotherFrameCaptureIntervalMinutes, mocks.userId),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCaptureIntervalChangedEvent]);
  });

  test("changeFrameCaptureInterval - armed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.changeFrameCaptureInterval(mocks.anotherFrameCaptureIntervalMinutes, mocks.userId),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCaptureIntervalChangedEvent]);
  });

  test("changeFrameCaptureInterval - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDisarmedEvent,
      ],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.changeFrameCaptureInterval(mocks.anotherFrameCaptureIntervalMinutes, mocks.userId),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCaptureIntervalChangedEvent]);
  });

  test("changeFrameCaptureInterval - LocationCanBeChanged - draft", async () => {
    const location = Facilities.Aggregates.Location.build(mocks.locationId, [], di.Adapters.System);

    expect(() =>
      location.changeFrameCaptureInterval(mocks.frameCaptureIntervalMinutes, mocks.userId),
    ).toThrow(Facilities.Invariants.LocationCanBeChanged.error);
  });

  test("changeFrameCaptureInterval - LocationCanBeChanged - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      di.Adapters.System,
    );

    expect(() =>
      location.changeFrameCaptureInterval(mocks.frameCaptureIntervalMinutes, mocks.userId),
    ).toThrow(Facilities.Invariants.LocationCanBeChanged.error);
  });

  test("changeFrameCaptureInterval - LocationFrameCaptureIntervalHasChanged", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      di.Adapters.System,
    );

    expect(() =>
      location.changeFrameCaptureInterval(mocks.frameCaptureIntervalMinutes, mocks.userId),
    ).toThrow(Facilities.Invariants.LocationFrameCaptureIntervalHasChanged.error);
  });

  test("delete - registered", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => location.delete(mocks.userId));

    expect(location.pullEvents()).toEqual([mocks.GenericLocationDeletedEvent]);
  });

  test("delete - armed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => location.delete(mocks.userId));

    expect(location.pullEvents()).toEqual([mocks.GenericLocationDeletedEvent]);
  });

  test("delete - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDisarmedEvent,
      ],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => location.delete(mocks.userId));

    expect(location.pullEvents()).toEqual([mocks.GenericLocationDeletedEvent]);
  });

  test("delete - LocationCanBeDeleted - draft", async () => {
    const location = Facilities.Aggregates.Location.build(mocks.locationId, [], di.Adapters.System);

    expect(() => location.delete(mocks.anotherUserId)).toThrow(
      Facilities.Invariants.LocationCanBeDeleted.error,
    );
  });

  test("delete - LocationCanBeDeleted - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      di.Adapters.System,
    );

    expect(() => location.delete(mocks.anotherUserId)).toThrow(
      Facilities.Invariants.LocationCanBeDeleted.error,
    );
  });

  test("captureFrame - first", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.captureFrame(mocks.ingestionKeyHash, mocks.T0.ms, mocks.frameObjectKey, mocks.etag.get()),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCapturedEvent]);
  });

  test("captureFrame - second", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ],
      di.Adapters.System,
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

  test("captureFrame - second - within tolerance", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ],
      di.Adapters.System,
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

  test("captureFrame - LocationFrameCaptureAuthorization", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      di.Adapters.System,
    );

    expect(() =>
      location.captureFrame(
        mocks.anotherIngestionKeyHash,
        mocks.T0.ms,
        mocks.frameObjectKey,
        mocks.etag.get(),
      ),
    ).toThrow(Facilities.Invariants.LocationFrameCaptureAuthorization.error);
  });

  test("captureFrame - LocationIsArmedFactory - registered", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      di.Adapters.System,
    );

    expect(() =>
      location.captureFrame(mocks.ingestionKeyHash, mocks.T0.ms, mocks.frameObjectKey, mocks.etag.get()),
    ).toThrow(Facilities.Invariants.LocationIsArmed.error);
  });

  test("captureFrame - LocationIsArmedFactory - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDisarmedEvent],
      di.Adapters.System,
    );

    expect(() =>
      location.captureFrame(mocks.ingestionKeyHash, mocks.T0.ms, mocks.frameObjectKey, mocks.etag.get()),
    ).toThrow(Facilities.Invariants.LocationIsArmed.error);
  });

  test("captureFrame - LocationIsArmedFactory - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      di.Adapters.System,
    );

    expect(() =>
      location.captureFrame(mocks.ingestionKeyHash, mocks.T0.ms, mocks.frameObjectKey, mocks.etag.get()),
    ).toThrow(Facilities.Invariants.LocationIsArmed.error);
  });

  test("captureFrame - LocationFrameCaptureIntervalElapsed - outside tolerance", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationFrameCapturedEvent,
      ],
      di.Adapters.System,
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
    ).toThrow(Facilities.Invariants.LocationFrameCaptureIntervalElapsed.error);
  });

  test("arm - registered", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => location.arm(mocks.userId));

    expect(location.pullEvents()).toEqual([mocks.GenericLocationArmedEvent]);
  });

  test("arm - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDisarmedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => location.arm(mocks.userId));

    expect(location.pullEvents()).toEqual([mocks.GenericLocationArmedEvent]);
  });

  test("arm - LocationCanBeArmed - armed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent],
      di.Adapters.System,
    );

    expect(() => location.arm(mocks.userId)).toThrow(Facilities.Invariants.LocationCanBeArmed.error);
  });

  test("arm - LocationCanBeArmed - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      di.Adapters.System,
    );

    expect(() => location.arm(mocks.userId)).toThrow(Facilities.Invariants.LocationCanBeArmed.error);
  });

  test("disarm", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => location.disarm(mocks.userId));

    expect(location.pullEvents()).toEqual([mocks.GenericLocationDisarmedEvent]);
  });

  test("disarm - LocationCanBeDisarmed - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDisarmedEvent,
      ],
      di.Adapters.System,
    );

    expect(() => location.disarm(mocks.userId)).toThrow(Facilities.Invariants.LocationCanBeDisarmed.error);
  });

  test("disarm - LocationCanBeDisarmed - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDeletedEvent,
      ],
      di.Adapters.System,
    );

    expect(() => location.disarm(mocks.userId)).toThrow(Facilities.Invariants.LocationCanBeDisarmed.error);
  });

  test("changeFrameRetentionDuration - registered", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.changeFrameRetentionDuration(mocks.anotherFrameRetentionDurationDays, mocks.userId),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameRetentionDurationChangedEvent]);
  });

  test("changeFrameRetentionDuration - armed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.changeFrameRetentionDuration(mocks.anotherFrameRetentionDurationDays, mocks.userId),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameRetentionDurationChangedEvent]);
  });

  test("changeFrameRetentionDuration - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDisarmedEvent,
      ],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.changeFrameRetentionDuration(mocks.anotherFrameRetentionDurationDays, mocks.userId),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameRetentionDurationChangedEvent]);
  });

  test("changeFrameRetentionDuration - LocationCanBeChanged - draft", async () => {
    const location = Facilities.Aggregates.Location.build(mocks.locationId, [], di.Adapters.System);

    expect(() =>
      location.changeFrameRetentionDuration(mocks.anotherFrameRetentionDurationDays, mocks.userId),
    ).toThrow(Facilities.Invariants.LocationCanBeChanged.error);
  });

  test("changeFrameRetentionDuration - LocationCanBeChanged - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      di.Adapters.System,
    );

    expect(() =>
      location.changeFrameRetentionDuration(mocks.anotherFrameRetentionDurationDays, mocks.userId),
    ).toThrow(Facilities.Invariants.LocationCanBeChanged.error);
  });

  test("changeFrameRetentionDuration - LocationFrameRetentionDurationHasChanged", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      di.Adapters.System,
    );

    expect(() =>
      location.changeFrameRetentionDuration(mocks.frameRetentionDurationDays, mocks.userId),
    ).toThrow(Facilities.Invariants.LocationFrameRetentionDurationHasChanged.error);
  });
});
