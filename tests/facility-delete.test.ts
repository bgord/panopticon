import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/facilities/${mocks.facilityId}/delete`;

describe("DELETE /api/facilities/:facilityId/delete", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "DELETE" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(401);
    expect(json).toEqual({ message: bg.ShieldAuthStrategyError.Rejected });
  });

  test("validation - incorrect id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using loggerError = spyOn(di.Adapters.System.Logger, "error");

    const response = await server.request(
      "/api/facilities/id/delete",
      { method: "DELETE", headers: mocks.revisionHeaders() },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type" });
    expect(loggerError).toHaveBeenCalledWith(expect.objectContaining({ operation: "validation" }));
  });

  test("validation - FacilityIsOwnedByRequester", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.anotherAuth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));
    using loggerError = spyOn(di.Adapters.System.Logger, "error");

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.revisionHeaders() },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "facility.is.owned.by.requester");
    expect(loggerError).toHaveBeenCalledWith(expect.objectContaining({ operation: "domain_error" }));
  });

  test("validation - FacilityIsOwnedByRequester - already deleted", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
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

    await testcases.assertInvariantError(response, 403, "facility.is.active");
  });

  test(" revision mismatch", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.correlationIdAndRevisionHeaders(99) },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 412, "revision.mismatch");
  });

  test("unknown error", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Tools.EventStore, "find").mockImplementation(mocks.throwIntentionalErrorAsync));
    using loggerError = spyOn(di.Adapters.System.Logger, "error");

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.revisionHeaders() },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(500);
    expect(json).toEqual({ message: "general.unknown" });
    expect(loggerError).toHaveBeenCalledWith(expect.objectContaining({ operation: "unknown_error" }));
  });

  test("happy path", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));

    const response = await server.request(
      url,
      { method: "DELETE", headers: mocks.correlationIdAndRevisionHeaders() },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericFacilityDeletedEvent]);
  });
});
