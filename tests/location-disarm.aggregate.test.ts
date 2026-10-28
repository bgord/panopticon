import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Location.disarm", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path - after arm on the same instance", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => {
      location.arm(mocks.userId);
      location.disarm(mocks.userId);
    });

    expect(location.pullEvents()).toEqual([
      mocks.GenericLocationArmedEvent,
      mocks.GenericLocationDisarmedEvent,
    ]);
  });

  test("LocationIsOwnedByRequester", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    expect(() => location.disarm(mocks.anotherUserId)).toThrow("location.is.owned.by.requester");
  });

  test("LocationIsOwnedByRequester - already deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      deps,
    );

    expect(() => location.disarm(mocks.anotherUserId)).toThrow("location.is.owned.by.requester");
  });

  test("LocationCanBeDisarmed - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDisarmedEvent,
      ],
      deps,
    );

    expect(() => location.disarm(mocks.userId)).toThrow("location.can.be.disarmed");
  });

  test("LocationCanBeDisarmed - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        mocks.GenericLocationArmedEvent,
        mocks.GenericLocationDeletedEvent,
      ],
      deps,
    );

    expect(() => location.disarm(mocks.userId)).toThrow("location.can.be.disarmed");
  });
});
