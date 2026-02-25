import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusLike<Facilities.Commands.LocationFrameCaptureIntervalChangeCommandType>;
};

export const LocationFrameCaptureIntervalChange =
  (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
    const userId = c.get("user").id;
    const revision = tools.Revision.fromWeakETag(c.get("WeakETag"));
    const body = await c.req.json();

    const facilityId = Facilities.VO.FacilityId.parse(c.req.param("facilityId"));
    const locationId = Facilities.VO.LocationId.parse(c.req.param("locationId"));
    const frameCaptureInterval = Facilities.VO.FrameCaptureInterval.parse(body.frameCaptureInterval);

    const command = Facilities.Commands.LocationFrameCaptureIntervalChangeCommand.parse({
      ...bg.createCommandEnvelope(deps),
      name: Facilities.Commands.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND,
      revision,
      payload: { facilityId, locationId, frameCaptureInterval, requesterId: userId },
    } satisfies Facilities.Commands.LocationFrameCaptureIntervalChangeCommandType);

    await deps.CommandBus.emit(command.name, command);

    return new Response();
  };
