import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("LocationAlarmSettingsCreator", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const policy = new Facilities.Policies.LocationAlarmSettingsCreator({ ...di.Adapters.System, ...di.Tools });

  test("onLocationRegisteredEvent", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    const ids = new bg.IdProviderDeterministicAdapter([mocks.locationAlarmSettingsId]);
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate").mockReturnValue(ids.generate()));

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onLocationRegisteredEvent(mocks.GenericLocationRegisteredEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationAlarmSettingsCreatedEvent]);
  });
});
