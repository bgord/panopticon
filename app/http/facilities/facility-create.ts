import * as bg from "@bgord/bun";
import type hono from "hono";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusLike<Facilities.Commands.FacilityCreateCommandType>;
};

export const FacilityCreate = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;
  const body = await c.req.json();

  const facilityId = Facilities.VO.FacilityId.parse(deps.IdProvider.generate());
  const facilityName = Facilities.VO.FacilityName.parse(body.facilityName);

  const command = Facilities.Commands.FacilityCreateCommand.parse({
    ...bg.createCommandEnvelope(deps),
    name: Facilities.Commands.FACILITY_CREATE_COMMAND,
    payload: { facilityId, facilityName, creatorId: userId },
  } satisfies Facilities.Commands.FacilityCreateCommandType);

  await deps.CommandBus.emit(command.name, command);

  return new Response();
};
