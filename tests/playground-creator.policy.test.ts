import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("PlaygroundCreator", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const policy = new Facilities.Policies.PlaygroundCreator(
    { playgroundFacilityName: mocks.facilityName },
    { ...di.Adapters.System, ...di.Tools },
  );

  test("onAccountCreatedEvent", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    const ids = new bg.IdProviderDeterministicAdapter([mocks.facilityId]);
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Facilities.GetFacilityCountPerUserQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate").mockReturnValue(ids.generate()));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onAccountCreatedEvent(mocks.GenericAccountCreatedEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericFacilityCreatedEvent]);
  });

  test("subscribes to ACCOUNT_CREATED_EVENT", () => {
    using on = spyOn(di.Tools.EventBus, "on");

    new Facilities.Policies.PlaygroundCreator(
      { playgroundFacilityName: mocks.facilityName },
      { ...di.Adapters.System, ...di.Tools },
    );

    expect(on).toHaveBeenCalledWith("ACCOUNT_CREATED_EVENT", expect.any(Function));
  });
});
