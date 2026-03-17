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
  const userId = c.get("user").id;
  const body = await c.req.json();

  const facilityId = v.parse(Facilities.VO.FacilityId, c.req.param("facilityId"));
  const locationId = v.parse(Facilities.VO.LocationId, deps.IdProvider.generate());
  const locationName = v.parse(Facilities.VO.LocationName, body.locationName);

  const secureKey = deps.SecureKeyGenerator.generate(v.parse(tools.IntegerPositive, 32));
  const ingestionKey = bg.Hash.fromBuffer(secureKey).get();
  const ingestionKeyHash = await deps.HashContent.hash(ingestionKey);

  const command = v.parse(Facilities.Commands.LocationRegisterCommand, {
    ...bg.createCommandEnvelope(deps),
    name: Facilities.Commands.LOCATION_REGISTER_COMMAND,
    payload: {
      locationId,
      locationName,
      facilityId,
      ingestionKeyHash: ingestionKeyHash.get(),
      creatorId: userId,
    },
  } satisfies Facilities.Commands.LocationRegisterCommandType);

  await deps.CommandBus.emit(command);

  return c.json({ ingestionKey });
};
