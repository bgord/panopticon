import { describe, expect, jest, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Sagas from "+facilities/sagas";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("FacilityCleaner", async () => {
  const di = await bootstrap();
  registerEventHandlers(di);
  registerCommandHandlers(di);

  const saga = new Sagas.FacilityCleaner({
    ...di.Adapters.System,
    ...di.Tools,
    ListFacilityLocationIds: di.Adapters.Facilities.ListFacilityLocationIds,
    repo: di.Adapters.Facilities.LocationRepository,
  });

  test("onFacilityDeleteEvent - single location", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save").mockImplementation(jest.fn());
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent])
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent]),
    );
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies
      .use(spyOn(di.Adapters.Facilities.ListFacilityLocationIds, "execute"))
      // @ts-expect-error TODO adjust after adapter implementation
      .mockResolvedValue([mocks.locationId]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onFacilityDeleteEvent(mocks.GenericFacilityDeletedEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationDeletedEvent]);
  });

  test("onFacilityDeleteEvent - multiple locations", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save").mockImplementation(jest.fn());
    using spies = new DisposableStack();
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
      .use(spyOn(di.Adapters.Facilities.ListFacilityLocationIds, "execute"))
      // @ts-expect-error TODO adjust after adapter implementation
      .mockResolvedValue([mocks.locationId, mocks.anotherLocationId]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onFacilityDeleteEvent(mocks.GenericFacilityDeletedEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationDeletedEvent]);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericAnotherLocationDeletedEvent]);
  });
});
