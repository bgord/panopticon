import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { bootstrap } from "+infra/bootstrap";
import { registerSseHandlers } from "+infra/register-sse-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";

const url = `/api/sse/${mocks.locationId}`;

describe("GET /api/sse/:locationId", async () => {
  const di = await bootstrap();
  registerSseHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(401);
    expect(json).toEqual({ message: bg.ShieldAuthStrategyError.Rejected, _known: true });
  });

  test("happy path - SseRegistry receives LOCATION_FRAME_CAPTURED_EVENT from EventBus", async () => {
    using sseRegistryEmit = spyOn(di.Tools.SseRegistry, "emit");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      di.Tools.EventBus.emit(mocks.GenericLocationFrameCapturedEvent),
    );

    const identity = await di.Tools.HashContent.hash(mocks.locationId);

    expect(sseRegistryEmit).toHaveBeenCalledWith(identity.get(), mocks.GenericLocationFrameCapturedEvent);
  });
});
