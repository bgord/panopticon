import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationFrameCaptureIntervalChangeCommandType>;
};

export const LocationFrameCaptureIntervalChange =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
    const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);
    const frameCaptureIntervalMinutes = v.parse(
      Facilities.VO.FrameCaptureIntervalMinutes,
      body["frameCaptureIntervalMinutes"],
    );

    const command = bg.command(
      Facilities.Commands.LocationFrameCaptureIntervalChangeCommand,
      {
        revision: context.middleware.revision.fromWeakETag(),
        payload: { facilityId, locationId, frameCaptureIntervalMinutes, requesterId: userId },
      },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
