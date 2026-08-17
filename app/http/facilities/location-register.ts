import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationRegisterCommandType>;
  SecureKeyGenerator: bg.SecureKeyGeneratorPort;
  HashContent: bg.HashContentStrategy;
};

export const LocationRegister = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const context = new bg.RequestContextHonoAdapter(c);
  const params = context.request.params();
  const body = await context.request.json();

  const userId = context.identity.userId() as bg.UUIDType;
  const locationId = v.parse(Facilities.VO.LocationId, deps.IdProvider.generate());
  const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
  const locationName = v.parse(Facilities.VO.LocationName, body["locationName"]);

  const secureKey = deps.SecureKeyGenerator.generate(tools.Int.positive(32));
  const ingestionKey = bg.Hash.fromBuffer(secureKey).get();
  const ingestionKeyHash = await deps.HashContent.hash(ingestionKey);

  const command = bg.command(
    Facilities.Commands.LocationRegisterCommand,
    {
      payload: {
        locationId,
        locationName,
        facilityId,
        ingestionKeyHash: ingestionKeyHash.get(),
        creatorId: userId,
      },
    },
    deps,
  );

  await deps.CommandBus.emit(command);

  return Response.json({ ingestionKey });
};
