import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("LocationRepository", async () => {
  const di = await bootstrap();

  test("no snapshot - no events", async () => {
    using _ = spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null);
    using eventStoreFind = spyOn(di.Tools.EventStore, "find").mockResolvedValue([]);

    const location = await di.Adapters.Facilities.LocationRepository.load(mocks.locationId);

    expect(location["status"]).toEqual(Facilities.VO.LocationStatusEnum.draft);
    expect(eventStoreFind).toHaveBeenCalledWith(
      Facilities.Aggregates.Location.registry,
      Facilities.Aggregates.Location.getStream(mocks.locationId),
      { fromRevision: undefined },
    );
  });

  test("no snapshot - with events", async () => {
    using _ = spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null);
    using eventStoreFind = spyOn(di.Tools.EventStore, "find").mockResolvedValue([
      mocks.GenericLocationRegisteredEvent,
    ]);

    const location = await di.Adapters.Facilities.LocationRepository.load(mocks.locationId);

    expect(location["status"]).toEqual(Facilities.VO.LocationStatusEnum.disarmed);
    expect(eventStoreFind).toHaveBeenCalledWith(
      Facilities.Aggregates.Location.registry,
      Facilities.Aggregates.Location.getStream(mocks.locationId),
      { fromRevision: undefined },
    );
  });

  test("snapshot - location that never captured a frame", async () => {
    using _ = spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [{ ...mocks.GenericLocationRegisteredEvent, revision: v.parse(tools.RevisionValue, 100) }],
      { ...di.Adapters.System, ...di.Tools },
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      di.Adapters.Facilities.LocationRepository.save(location),
    );

    const [saved] = eventStoreSave.mock.calls[0]!;
    const snapshot = saved.find((event) => event.name === Facilities.Events.LOCATION_SNAPSHOT_EVENT);

    expect(snapshot?.payload.lastFrameCapturedAt).toBeNull();
  });

  test("snapshot - deleted location", async () => {
    using _ = spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    const location = Facilities.Aggregates.Location.build(
      mocks.locationId,
      [
        mocks.GenericLocationRegisteredEvent,
        { ...mocks.GenericLocationDeletedEvent, revision: v.parse(tools.RevisionValue, 100) },
      ],
      { ...di.Adapters.System, ...di.Tools },
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      di.Adapters.Facilities.LocationRepository.save(location),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([]);
  });

  test("snapshot", async () => {
    using _ = spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(mocks.GenericLocationSnapshotEvent);
    using eventStoreFind = spyOn(di.Tools.EventStore, "find").mockResolvedValue([
      mocks.GenericLocationSnapshotEvent,
    ]);

    const location = await di.Adapters.Facilities.LocationRepository.load(mocks.locationId);

    expect(location["status"]).toEqual(Facilities.VO.LocationStatusEnum.disarmed);
    expect(location.revision.value).toEqual(mocks.GenericLocationSnapshotEvent.revision);
    expect(eventStoreFind).toHaveBeenCalledWith(
      Facilities.Aggregates.Location.registry,
      Facilities.Aggregates.Location.getStream(mocks.locationId),
      { fromRevision: mocks.GenericLocationSnapshotEvent.revision },
    );
  });
});
