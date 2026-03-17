import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationFrameRetentionDurationChangeCommandType>;
};

export const LocationFrameRetentionDurationChange =
  (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
    const userId = c.get("user").id;
    const revision = tools.Revision.fromWeakETag(c.get("WeakETag"));
    const body = await c.req.json();

    const facilityId = v.parse(Facilities.VO.FacilityId, c.req.param("facilityId"));
    const locationId = v.parse(Facilities.VO.LocationId, c.req.param("locationId"));
    const frameRetentionDurationDays = v.parse(
      Facilities.VO.FrameRetentionDurationDays,
      body.frameRetentionDurationDays,
    );

    const command = v.parse(Facilities.Commands.LocationFrameRetentionDurationChangeCommand, {
      ...bg.createCommandEnvelope(deps),
      name: Facilities.Commands.LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND,
      revision,
      payload: { facilityId, locationId, frameRetentionDurationDays, requesterId: userId },
    } satisfies Facilities.Commands.LocationFrameRetentionDurationChangeCommandType);

    await deps.CommandBus.emit(command);

    return new Response();
  };
