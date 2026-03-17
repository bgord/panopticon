import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationFrameCaptureIntervalChangeCommandType>;
};

export const LocationFrameCaptureIntervalChange =
  (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
    const userId = c.get("user").id;
    const revision = tools.Revision.fromWeakETag(c.get("WeakETag"));
    const body = await c.req.json();

    const facilityId = v.parse(Facilities.VO.FacilityId, c.req.param("facilityId"));
    const locationId = v.parse(Facilities.VO.LocationId, c.req.param("locationId"));
    const frameCaptureIntervalMinutes = v.parse(
      Facilities.VO.FrameCaptureIntervalMinutes,
      body.frameCaptureIntervalMinutes,
    );

    const command = v.parse(Facilities.Commands.LocationFrameCaptureIntervalChangeCommand, {
      ...bg.createCommandEnvelope(deps),
      name: Facilities.Commands.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND,
      revision,
      payload: { facilityId, locationId, frameCaptureIntervalMinutes, requesterId: userId },
    } satisfies Facilities.Commands.LocationFrameCaptureIntervalChangeCommandType);

    await deps.CommandBus.emit(command);

    return new Response();
  };
