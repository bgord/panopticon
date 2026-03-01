import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusLike<Facilities.Commands.LocationDisarmCommandType>;
};

export const LocationDisarm = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;
  const revision = tools.Revision.fromWeakETag(c.get("WeakETag"));

  const facilityId = Facilities.VO.FacilityId.parse(c.req.param("facilityId"));
  const locationId = Facilities.VO.LocationId.parse(c.req.param("locationId"));

  const command = Facilities.Commands.LocationDisarmCommand.parse({
    ...bg.createCommandEnvelope(deps),
    name: Facilities.Commands.LOCATION_DISARM_COMMAND,
    revision,
    payload: { locationId, facilityId, requesterId: userId },
  } satisfies Facilities.Commands.LocationDisarmCommandType);

  await deps.CommandBus.emit(command.name, command);

  return new Response();
};
