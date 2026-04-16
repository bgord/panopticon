import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("FacilityDeleter", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const policy = new Facilities.Policies.FacilityDeleter({
    ...di.Adapters.System,
    ...di.Tools,
    ListFacilityLocationIdsQuery: di.Adapters.Facilities.ListFacilityLocationIdsQuery,
    repo: di.Adapters.Facilities.LocationRepository,
  });

  test("onFacilityDeleteEvent - single location", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent])
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent]),
    );
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies
      .use(spyOn(di.Adapters.Facilities.ListFacilityLocationIdsQuery, "execute"))
      .mockResolvedValue([mocks.locationId]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onFacilityDeleteEvent(mocks.GenericFacilityDeletedEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationDeletedEvent]);
  });

  test("onFacilityDeleteEvent - multiple locations", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent])
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent])
        .mockResolvedValueOnce([mocks.GenericAnotherLocationRegisteredEvent])
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent])
        .mockResolvedValueOnce([mocks.GenericAnotherLocationRegisteredEvent]),
    );
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies
      .use(spyOn(di.Adapters.Facilities.ListFacilityLocationIdsQuery, "execute"))
      .mockResolvedValue([mocks.locationId, mocks.anotherLocationId]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onFacilityDeleteEvent(mocks.GenericFacilityDeletedEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationDeletedEvent]);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericAnotherLocationDeletedEvent]);
  });
});
