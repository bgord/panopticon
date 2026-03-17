import * as bg from "@bgord/bun";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.FacilityCreateCommandType>;
};

export const FacilityCreate = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;
  const body = await c.req.json();

  const facilityId = v.parse(Facilities.VO.FacilityId, deps.IdProvider.generate());
  const facilityName = v.parse(Facilities.VO.FacilityName, body.facilityName);

  const command = v.parse(Facilities.Commands.FacilityCreateCommand, {
    ...bg.createCommandEnvelope(deps),
    name: Facilities.Commands.FACILITY_CREATE_COMMAND,
    payload: { facilityId, facilityName, creatorId: userId },
  } satisfies Facilities.Commands.FacilityCreateCommandType);

  await deps.CommandBus.emit(command);

  return new Response();
};
