import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Location.arm", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path - registered", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => location.arm(mocks.userId));

    expect(location.pullEvents()).toEqual([mocks.GenericLocationArmedEvent]);
  });

  test("happy path - disarmed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDisarmedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => location.arm(mocks.userId));

    expect(location.pullEvents()).toEqual([mocks.GenericLocationArmedEvent]);
  });

  test("LocationIsOwnedByRequester", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent],
      deps,
    );

    expect(() => location.arm(mocks.anotherUserId)).toThrow("location.is.owned.by.requester");
  });

  test("LocationIsOwnedByRequester - already deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      deps,
    );

    expect(() => location.arm(mocks.anotherUserId)).toThrow("location.is.owned.by.requester");
  });

  test("LocationCanBeArmed - armed", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent],
      deps,
    );

    expect(() => location.arm(mocks.userId)).toThrow("location.can.be.armed");
  });

  test("LocationCanBeArmed - deleted", async () => {
    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent],
      deps,
    );

    expect(() => location.arm(mocks.userId)).toThrow("location.can.be.armed");
  });
});
