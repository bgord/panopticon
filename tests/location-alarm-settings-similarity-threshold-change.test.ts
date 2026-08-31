import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/facilities/${mocks.facilityId}/locations/${mocks.locationId}/settings/${mocks.locationAlarmSettingsId}/similarity-threshold`;

const body = JSON.stringify({ motionAlarmSimilarityThreshold: mocks.motionDetectionNoSimilarity });

describe(`PATCH ${url}`, async () => {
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
      `/api/facilities/id/locations/${mocks.locationId}/settings/${mocks.locationAlarmSettingsId}/similarity-threshold`,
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
      `/api/facilities/${mocks.facilityId}/locations/id/settings/${mocks.locationAlarmSettingsId}/similarity-threshold`,
      { method: "PATCH", headers: mocks.revisionHeaders(), body: JSON.stringify({}) },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - incorrect location Alarm Settings Id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `/api/facilities/${mocks.facilityId}/locations/${mocks.locationId}/settings/id/similarity-threshold`,
      { method: "PATCH", headers: mocks.revisionHeaders(), body: JSON.stringify({}) },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "uuid.type", _known: true });
  });

  test("validation - motion alarm similarity threshold - empty", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(), body: JSON.stringify({}) },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "motion.detection.similarity.min.max", _known: true });
  });

  test("validation - motion alarm similarity threshold - too small", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      {
        method: "PATCH",
        headers: mocks.revisionHeaders(),
        body: JSON.stringify({ motionAlarmSimilarityThreshold: -1 }),
      },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "motion.detection.similarity.min.max", _known: true });
  });

  test("validation - motion alarm similarity threshold - too big", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      {
        method: "PATCH",
        headers: mocks.revisionHeaders(),
        body: JSON.stringify({ motionAlarmSimilarityThreshold: 101 }),
      },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(400);
    expect(json).toEqual({ message: "motion.detection.similarity.min.max", _known: true });
  });

  test("validation - LocationAlarmSettingsChangeAllowed - not changed", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericLocationAlarmSettingsCreatedEvent]),
    );

    const response = await server.request(
      url,
      {
        method: "PATCH",
        headers: mocks.revisionHeaders(),
        body: JSON.stringify({ motionAlarmSimilarityThreshold: mocks.motionDetectionThreshold }),
      },
      mocks.ip,
    );

    await testcases.assertInvariantError(
      response,
      403,
      "location.alarm.settings.similarity.threshold.has.changed",
    );
  });

  test("validation - LocationAlarmSettingsChangeAllowed - empty", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([]));

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(), body },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "location.alarm.settings.change.allowed.error");
  });

  test("validation - LocationAlarmSettingsChangeAllowed - another user", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.anotherAuth));
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(spyOn(di.Tools.EventStore, "find").mockResolvedValue([]));

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(), body },
      mocks.ip,
    );

    await testcases.assertInvariantError(response, 403, "location.alarm.settings.change.allowed.error");
  });

  test("revision mismatch", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericLocationAlarmSettingsCreatedEvent]),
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
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValue([mocks.GenericLocationAlarmSettingsCreatedEvent]),
    );

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.correlationIdAndRevisionHeaders(), body },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([
      mocks.GenericLocationAlarmSettingsSimilarityThresholdChangedEvent,
    ]);
  });
});
