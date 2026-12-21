import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/facilities/${mocks.facilityId}/locations/register`;

describe("POST /api/facilities/:facilityId/locations/register", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - incorrect id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      "/api/facilities/id/locations/register",
      { method: "POST", headers: mocks.revisionHeaders(), body: JSON.stringify({}) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("validation - location name - empty", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValueOnce(mocks.auth);

    const response = await server.request(url, { method: "POST", body: JSON.stringify({}) }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "location.name.type");
  });

  test("validation - location name - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValueOnce(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ locationName: "!!!" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "location.name.invalid");
  });

  test("validation - FacilityIsOwnedByRequester", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.anotherAuth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.revisionHeaders(),
        body: JSON.stringify({ locationName: mocks.locationName }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "facility.is.owned.by.requester");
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
      {
        method: "POST",
        headers: mocks.revisionHeaders(),
        body: JSON.stringify({ locationName: mocks.locationName }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "facility.is.owned.by.requester");
  });

  test("validation - FacilityIsActive", async () => {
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
      {
        method: "POST",
        headers: mocks.revisionHeaders(),
        body: JSON.stringify({ locationName: mocks.locationName }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "facility.is.active");
  });

  test("validation - LocationsPerFacilityLimit", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(
      spyOn(di.Adapters.Facilities.GetLocationCountPerFacilityQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(6),
      ),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdAndRevisionHeaders(),
        body: JSON.stringify({ locationName: mocks.locationName }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "locations.per.facility.limit");
  });

  test("happy path", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    const ids = new bg.IdProviderDeterministicAdapter([mocks.locationId]);
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate").mockReturnValue(ids.generate()));
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(
      spyOn(di.Adapters.Facilities.GetLocationCountPerFacilityQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(5),
      ),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdAndRevisionHeaders(),
        body: JSON.stringify({ locationName: mocks.locationName }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ ingestionKey: mocks.ingestionKeyRaw });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationRegisteredEvent]);
  });

  test("happy path - below limit", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    const ids = new bg.IdProviderDeterministicAdapter([mocks.locationId]);
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate").mockReturnValue(ids.generate()));
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericFacilityCreatedEvent]));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(
      spyOn(di.Adapters.Facilities.GetLocationCountPerFacilityQuery, "execute").mockResolvedValue(
        tools.Int.nonNegative(4),
      ),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdAndRevisionHeaders(),
        body: JSON.stringify({ locationName: mocks.locationName }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ ingestionKey: mocks.ingestionKeyRaw });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericLocationRegisteredEvent]);
  });
});
