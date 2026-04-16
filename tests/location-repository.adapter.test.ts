import { describe, expect, spyOn, test } from "bun:test";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("LocationRepository", async () => {
  const di = await bootstrap();

  test("no snapshot - no events", async () => {
    using _ = spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null);
    using eventStoreFind = spyOn(di.Tools.EventStore, "find").mockResolvedValue([]);

    const location = await di.Adapters.Facilities.LocationRepository.load(mocks.locationId);

    expect(location.status).toEqual(Facilities.VO.LocationStatusEnum.draft);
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

    expect(location.status).toEqual(Facilities.VO.LocationStatusEnum.disarmed);
    expect(eventStoreFind).toHaveBeenCalledWith(
      Facilities.Aggregates.Location.registry,
      Facilities.Aggregates.Location.getStream(mocks.locationId),
      { fromRevision: undefined },
    );
  });

  test("snapshot", async () => {
    using _ = spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(mocks.GenericLocationSnapshotEvent);
    using eventStoreFind = spyOn(di.Tools.EventStore, "find").mockResolvedValue([
      mocks.GenericLocationSnapshotEvent,
    ]);

    const location = await di.Adapters.Facilities.LocationRepository.load(mocks.locationId);

    expect(location.status).toEqual(Facilities.VO.LocationStatusEnum.disarmed);
    expect(location.revision.value).toEqual(mocks.GenericLocationSnapshotEvent.revision);
    expect(eventStoreFind).toHaveBeenCalledWith(
      Facilities.Aggregates.Location.registry,
      Facilities.Aggregates.Location.getStream(mocks.locationId),
      { fromRevision: mocks.GenericLocationSnapshotEvent.revision },
    );
  });
});
