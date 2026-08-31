import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/facilities/${mocks.facilityId}/locations/${mocks.locationId}/frame-retention-duration-change`;

const body = JSON.stringify({ frameRetentionDurationDays: mocks.anotherFrameRetentionDurationDays });

describe("PATCH /api/facilities/:facilityId/locations/:locationId/frame-retention-duration-change", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "PATCH" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(401);
    expect(json).toEqual({ message: bg.ShieldAuthStrategyError.Rejected, _known: true });
  });

  test("validation - incorrect facility id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/facilities/id/locations/${mocks.locationId}/frame-retention-duration-change`,
      { method: "PATCH", headers: mocks.revisionHeaders(), body: JSON.stringify({}) },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - incorrect location id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/facilities/${mocks.facilityId}/locations/id/frame-retention-duration-change`,
      { method: "PATCH", headers: mocks.revisionHeaders(), body: JSON.stringify({}) },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - frame capture interval - empty", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(), body: JSON.stringify({}) },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "frame.retention.duration.days.min.max", _known: true });
  });

  test("validation - frame capture interval - too small", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      {
        method: "PATCH",
        headers: mocks.revisionHeaders(),
        body: JSON.stringify({ frameCaptureInterval: 0 }),
      },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "frame.retention.duration.days.min.max", _known: true });
  });

  test("validation - frame capture interval - too big", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      {
        method: "PATCH",
        headers: mocks.revisionHeaders(),
        body: JSON.stringify({ frameCaptureInterval: 61 }),
      },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "frame.retention.duration.days.min.max", _known: true });
  });

  test("validation - FacilityIsOwnedByRequester", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.anotherAuth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(), body },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "facility.is.owned.by.requester");
  });

  test("validation - LocationCanBeChanged - draft", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent])
        .mockResolvedValueOnce([]),
    );

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.correlationIdAndRevisionHeaders(), body },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "location.can.be.changed");
  });

  test("validation - LocationCanBeChanged - deleted", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent]),
    );

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.correlationIdAndRevisionHeaders(), body },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "location.can.be.changed");
  });

  test("validation - LocationFrameRetentionDurationHasChanged", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent]),
    );

    const response = await server.request(
      url,
      {
        method: "PATCH",
        headers: mocks.correlationIdAndRevisionHeaders(),
        body: JSON.stringify({ frameRetentionDurationDays: mocks.frameRetentionDurationDays }),
      },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "location.frame.retention.duration.has.changed");
  });

  test("revision mismatch", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent]),
    );

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.correlationIdAndRevisionHeaders(99), body },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 412, "revision.mismatch");
  });

  test("happy path - registered", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent]),
    );

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.correlationIdAndRevisionHeaders(), body },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameRetentionDurationChangedEvent]);
  });

  test("happy path - armed", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent]),
    );

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.correlationIdAndRevisionHeaders(), body },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameRetentionDurationChangedEvent]);
  });

  test("happy path - disarmed", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent])
        .mockResolvedValueOnce([
          mocks.GenericLocationRegisteredEvent,
          mocks.GenericLocationArmedEvent,
          mocks.GenericLocationDisarmedEvent,
        ]),
    );

    const response = await server.request(
      url,
      {
        method: "PATCH",
        headers: mocks.correlationIdAndRevisionHeaders(),
        body: JSON.stringify({ frameRetentionDurationDays: mocks.anotherFrameRetentionDurationDays }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationFrameRetentionDurationChangedEvent]);
  });
});
