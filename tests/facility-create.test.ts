import { describe, expect, jest, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/facilities/create";

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("facility name - validation - empty", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValueOnce(mocks.auth);

    const response = await server.request(url, { method: "POST", body: JSON.stringify({}) }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "facility.name.type", _known: true });
  });

  test("facility name - validation - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValueOnce(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ facilityName: "!!!" }) },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "facility.name.invalid", _known: true });
  });

  test("FacilitiesPerUserLimit", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save").mockImplementationOnce(jest.fn());
    const ids = new bg.IdProviderDeterministicAdapter([mocks.facilityId]);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValueOnce(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementationOnce(() => mocks.revision));
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate").mockReturnValue(ids.generate()));
    spies.use(
      spyOn(di.Adapters.Facilities.GetFacilityCounterPerUserQuery, "execute").mockResolvedValue(
        v.parse(tools.IntegerNonNegative, 6),
      ),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({ facilityName: mocks.facilityName }),
        headers: mocks.correlationIdHeaders,
      },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "facilities.per.user.limit");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save").mockImplementationOnce(jest.fn());
    using spies = new DisposableStack();
    const ids = new bg.IdProviderDeterministicAdapter([mocks.facilityId]);
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValueOnce(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementationOnce(() => mocks.revision));
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate").mockReturnValue(ids.generate()));
    spies.use(
      spyOn(di.Adapters.Facilities.GetFacilityCounterPerUserQuery, "execute").mockResolvedValue(
        v.parse(tools.IntegerNonNegative, 5),
      ),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({ facilityName: mocks.facilityName }),
        headers: mocks.correlationIdHeaders,
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericFacilityCreatedEvent]);
  });
});
