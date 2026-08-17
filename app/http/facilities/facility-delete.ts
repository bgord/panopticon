import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.FacilityDeleteCommandType>;
};

export const FacilityDelete =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const userId = context.identity.authenticatedUserId();
    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);

    const command = bg.command(
      Facilities.Commands.FacilityDeleteCommand,
      { revision: context.middleware.revision.fromWeakETag(), payload: { facilityId, requesterId: userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
