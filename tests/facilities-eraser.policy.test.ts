import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("FacilitiesEraser", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const policy = new Facilities.Policies.FacilitiesEraser({
    ...di.Adapters.System,
    ...di.Tools,
    ListFacilitiesForUserQuery: di.Adapters.Facilities.ListFacilitiesForUserQuery,
    repo: di.Adapters.Facilities.FacilityRepository,
  });

  test("onAccountDeletedEvent - no facilities", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using _ = spyOn(di.Adapters.Facilities.ListFacilitiesForUserQuery, "execute").mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onAccountDeletedEvent(mocks.GenericAccountDeletedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("onAccountDeletedEvent - single facility", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies
      .use(spyOn(di.Adapters.Facilities.ListFacilitiesForUserQuery, "execute"))
      .mockResolvedValue([mocks.facility]);
    spies.use(spyOn(di.Adapters.Facilities.ListFacilityLocationIdsQuery, "execute")).mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onAccountDeletedEvent(mocks.GenericAccountDeletedEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericFacilityDeletedEvent]);
  });

  test("subscribes to ACCOUNT_DELETED_EVENT", () => {
    using on = spyOn(di.Tools.EventBus, "on");

    new Facilities.Policies.FacilitiesEraser({
      ...di.Adapters.System,
      ...di.Tools,
      ListFacilitiesForUserQuery: di.Adapters.Facilities.ListFacilitiesForUserQuery,
      repo: di.Adapters.Facilities.FacilityRepository,
    });

    expect(on).toHaveBeenCalledWith("ACCOUNT_DELETED_EVENT", expect.any(Function));
  });
});
