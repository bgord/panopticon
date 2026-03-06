import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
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

    const facilityId = Facilities.VO.FacilityId.parse(c.req.param("facilityId"));
    const locationId = Facilities.VO.LocationId.parse(c.req.param("locationId"));
    const frameRetentionDurationDays = Facilities.VO.FrameRetentionDurationDays.parse(
      body.frameRetentionDurationDays,
    );

    const command = Facilities.Commands.LocationFrameRetentionDurationChangeCommand.parse({
      ...bg.createCommandEnvelope(deps),
      name: Facilities.Commands.LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND,
      revision,
      payload: { facilityId, locationId, frameRetentionDurationDays, requesterId: userId },
    } satisfies Facilities.Commands.LocationFrameRetentionDurationChangeCommandType);

    await deps.CommandBus.emit(command.name, command);

    return new Response();
  };
