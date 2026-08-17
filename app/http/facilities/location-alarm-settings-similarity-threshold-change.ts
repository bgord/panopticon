import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationAlarmSettingsSimilarityThresholdChangeCommandType>;
};

export const LocationAlarmSettingsSimilarityThresholdChange =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
    const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);
    const locationAlarmSettingsId = v.parse(
      Facilities.VO.LocationAlarmSettingsId,
      params["locationAlarmSettingsId"],
    );
    const motionAlarmSimilarityThreshold = v.parse(
      Facilities.VO.MotionDetectionSimilarity,
      body["motionAlarmSimilarityThreshold"],
    );

    const command = bg.command(
      Facilities.Commands.LocationAlarmSettingsSimilarityThresholdChangeCommand,
      {
        revision: context.middleware.revision.fromWeakETag(),
        payload: {
          motionAlarmSimilarityThreshold,
          locationAlarmSettingsId,
          facilityId,
          locationId,
          requesterId: userId,
        },
      },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
