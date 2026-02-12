import * as bg from "@bgord/bun";
import type hono from "hono";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusLike<Facilities.Commands.LocationRegisterCommandType>;
};

export const LocationRegister = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;
  const body = await c.req.json();

  const facilityId = Facilities.VO.FacilityId.parse(c.req.param("facilityId"));
  const locationId = Facilities.VO.LocationId.parse(deps.IdProvider.generate());
  const locationName = Facilities.VO.LocationName.parse(body.locationName);

  const command = Facilities.Commands.LocationRegisterCommand.parse({
    ...bg.createCommandEnvelope(deps),
    name: Facilities.Commands.LOCATION_REGISTER_COMMAND,
    payload: { locationId, locationName, facilityId, creatorId: userId },
  } satisfies Facilities.Commands.LocationRegisterCommandType);

  await deps.CommandBus.emit(command.name, command);

  return new Response();
};
