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
  const context = new bg.RequestContextHonoAdapter(c);
  const body = await context.request.json();

  const userId = context.identity.userId() as bg.UUIDType;
  const facilityId = v.parse(Facilities.VO.FacilityId, deps.IdProvider.generate());
  const facilityName = v.parse(Facilities.VO.FacilityName, body["facilityName"]);

  const command = bg.command(
    Facilities.Commands.FacilityCreateCommand,
    { payload: { facilityId, facilityName, creatorId: userId } },
    deps,
  );

  await deps.CommandBus.emit(command);

  return new Response();
};
