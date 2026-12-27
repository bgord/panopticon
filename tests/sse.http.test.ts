import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { bootstrap } from "+infra/bootstrap";
import { registerSseHandlers } from "+infra/register-sse-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/sse/${mocks.locationId}`;

describe("GET /api/sse/:locationId", async () => {
  const di = await bootstrap();
  registerSseHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "GET" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test.each([
    mocks.GenericLocationFrameCapturedEvent,
    mocks.GenericMotionAlarmRaisedEvent,
    mocks.GenericMotionAlarmEscalatedEvent,
  ])("happy path - subscriber receives $name", async (event) => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValueOnce(mocks.auth);
    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();

    await bg.CorrelationStorage.run(mocks.correlationId, async () => di.Tools.EventBus.emit(event));
    const message = await reader.read();
    await reader.cancel();

    expect(message.value).toContain(`event: ${event.name}`);
  });
});
