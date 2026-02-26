import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusLike<Facilities.Commands.LocationRegisterCommandType>;
  SecureKeyGenerator: bg.SecureKeyGeneratorPort;
  HashContent: bg.HashContentStrategy;
};

export const LocationRegister = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;
  const body = await c.req.json();

  const facilityId = Facilities.VO.FacilityId.parse(c.req.param("facilityId"));
  const locationId = Facilities.VO.LocationId.parse(deps.IdProvider.generate());
  const locationName = Facilities.VO.LocationName.parse(body.locationName);

  const secureKey = deps.SecureKeyGenerator.generate(tools.IntegerPositive.parse(32));
  const ingestionKey = bg.Hash.fromBuffer(secureKey).get();
  const ingestionKeyHash = await deps.HashContent.hash(ingestionKey);

  const command = Facilities.Commands.LocationRegisterCommand.parse({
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

  await deps.CommandBus.emit(command.name, command);

  return c.json({ ingestionKey });
};
