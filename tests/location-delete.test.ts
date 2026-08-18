import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/facilities/${mocks.facilityId}/locations/${mocks.locationId}/delete`;

describe("DELETE /api/facilities/:facilityId/locations/:locationId/delete", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "DELETE" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(403);
    expect(json).toEqual({ message: bg.ShieldAuthStrategyError.Rejected, _known: true });
  });

  test("validation - incorrect facility id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/facilities/id/locations/${mocks.locationId}/delete`,
      { method: "DELETE", headers: mocks.revisionHeaders() },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - incorrect location id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/facilities/${mocks.facilityId}/locations/id/delete`,
      { method: "DELETE", headers: mocks.revisionHeaders() },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - FacilityIsOwnedByRequester", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.anotherAuth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.revisionHeaders() },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "facility.is.owned.by.requester");
  });

  test("validation - FacilityIsOwnedByRequester - already deleted", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.anotherAuth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([
        mocks.GenericFacilityCreatedEvent,
        mocks.GenericFacilityDeletedEvent,
      ]),
    );

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.revisionHeaders() },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "facility.is.owned.by.requester");
  });

  test("validation - LocationCanBeDeleted - draft", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "findLast")).mockResolvedValue(null);
    spies
      .use(spyOn(di.Tools.EventStore, "find"))
      .mockResolvedValue([mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent]);

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.correlationIdAndRevisionHeaders() },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "location.can.be.deleted");
  });

  test("validation - LocationCanBeDeleted - deleted", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent, mocks.GenericFacilityDeletedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent, mocks.GenericLocationDeletedEvent]),
    );

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.correlationIdAndRevisionHeaders() },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "location.can.be.deleted");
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
      { method: "DELETE", headers: mocks.correlationIdAndRevisionHeaders(99) },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 412, "revision.mismatch");
  });

  test("happy path - registered", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent]),
    );
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.correlationIdAndRevisionHeaders() },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationDeletedEvent]);
  });

  test("happy path - armed", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Tools.EventStore, "findLast").mockResolvedValue(null));
    spies.use(
      spyOn(di.Tools.EventStore, "find")
        .mockResolvedValueOnce([mocks.GenericFacilityCreatedEvent])
        .mockResolvedValueOnce([mocks.GenericLocationRegisteredEvent, mocks.GenericLocationArmedEvent]),
    );
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.correlationIdAndRevisionHeaders() },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationDeletedEvent]);
  });

  test("happy path - disarmed", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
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
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.correlationIdAndRevisionHeaders() },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationDeletedEvent]);
  });
});
