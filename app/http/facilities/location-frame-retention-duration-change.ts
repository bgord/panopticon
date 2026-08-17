import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationFrameRetentionDurationChangeCommandType>;
};

export const LocationFrameRetentionDurationChange =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
    const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);
    const frameRetentionDurationDays = v.parse(
      Facilities.VO.FrameRetentionDurationDays,
      body["frameRetentionDurationDays"],
    );

    const command = bg.command(
      Facilities.Commands.LocationFrameRetentionDurationChangeCommand,
      {
        revision: context.middleware.revision.fromWeakETag(),
        payload: { facilityId, locationId, frameRetentionDurationDays, requesterId: userId },
      },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
