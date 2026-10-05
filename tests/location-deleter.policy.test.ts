import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("LocationDeleter", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const policy = new Facilities.Policies.LocationDeleter({ ...di.Adapters.System, ...di.Tools });

  test("onLocationDeletedEvent", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onLocationDeletedEvent(mocks.GenericLocationDeletedEvent),
    );

    expect(enqueue).toHaveBeenCalledWith(mocks.GenericLocationDeleteJob);
  });
});
