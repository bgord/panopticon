import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationDeleteCommandType>;
};

export const LocationDelete =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const userId = context.identity.authenticatedUserId();
    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
    const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);

    const command = bg.command(
      Facilities.Commands.LocationDeleteCommand,
      {
        revision: context.middleware.revision.fromWeakETag(),
        payload: { locationId, facilityId, requesterId: userId },
      },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
