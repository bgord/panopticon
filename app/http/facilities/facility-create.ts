import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.FacilityCreateCommandType>;
};

export const FacilityCreate =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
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
