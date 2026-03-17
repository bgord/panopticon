import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationDisarmCommandType>;
};

export const LocationDisarm = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;
  const revision = tools.Revision.fromWeakETag(c.get("WeakETag"));

  const facilityId = v.parse(Facilities.VO.FacilityId, c.req.param("facilityId"));
  const locationId = v.parse(Facilities.VO.LocationId, c.req.param("locationId"));

  const command = v.parse(Facilities.Commands.LocationDisarmCommand, {
    ...bg.createCommandEnvelope(deps),
    name: Facilities.Commands.LOCATION_DISARM_COMMAND,
    revision,
    payload: { locationId, facilityId, requesterId: userId },
  } satisfies Facilities.Commands.LocationDisarmCommandType);

  await deps.CommandBus.emit(command);

  return new Response();
};
