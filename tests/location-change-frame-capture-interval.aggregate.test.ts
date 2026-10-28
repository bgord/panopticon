import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Location.changeFrameCaptureInterval", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path - registered", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.changeFrameCaptureInterval(mocks.anotherFrameCaptureIntervalMinutes, mocks.userId),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCaptureIntervalChangedEvent]);
  });

  test("happy path - armed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.changeFrameCaptureInterval(mocks.anotherFrameCaptureIntervalMinutes, mocks.userId),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCaptureIntervalChangedEvent]);
  });

  test("happy path - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDisarmedEvent,
      ],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      location.changeFrameCaptureInterval(mocks.anotherFrameCaptureIntervalMinutes, mocks.userId),
    );

    expect(location.pullEvents()).toEqual([mocks.GenericLocationFrameCaptureIntervalChangedEvent]);
  });

  test("LocationIsOwnedByRequester", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    expect(() =>
      location.changeFrameCaptureInterval(mocks.anotherFrameCaptureIntervalMinutes, mocks.anotherUserId),
    ).toThrow("location.is.owned.by.requester");
  });

  test("LocationIsOwnedByRequester - draft", async () => {
    const location = Facilities.Aggregates.Location.build(mocks.locationId, [], deps);

    expect(() =>
      location.changeFrameCaptureInterval(mocks.frameCaptureIntervalMinutes, mocks.userId),
    ).toThrow("location.is.owned.by.requester");
  });

  test("LocationCanBeChanged - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      deps,
    );

    expect(() =>
      location.changeFrameCaptureInterval(mocks.frameCaptureIntervalMinutes, mocks.userId),
    ).toThrow("location.can.be.changed");
  });

  test("LocationFrameCaptureIntervalHasChanged", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    expect(() =>
      location.changeFrameCaptureInterval(mocks.frameCaptureIntervalMinutes, mocks.userId),
    ).toThrow("location.frame.capture.interval.has.changed");
  });
});
