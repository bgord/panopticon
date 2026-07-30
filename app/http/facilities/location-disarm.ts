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
  const context = new bg.RequestContextHonoAdapter(c);
  const params = context.request.params();

  const userId = context.identity.userId() as string;
  const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
  const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);
  const revision = tools.Revision.fromWeakETag(context.middleware.weakETag());

  const command = bg.command(
    Facilities.Commands.LocationDisarmCommand,
    { revision, payload: { locationId, facilityId, requesterId: userId } },
    deps,
  );

  await deps.CommandBus.emit(command);

  return new Response();
};
