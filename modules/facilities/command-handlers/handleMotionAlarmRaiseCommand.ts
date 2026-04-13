import type * as Facilities from "+facilities";

type Dependencies = {
  LocationHasActiveMotionAlarmQuery: Facilities.Queries.LocationHasActiveMotionAlarm;
};

export const handleMotionAlarmRaiseCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.MotionAlarmRaiseCommandType) => {
    const locationHasActiveMotionAlarm = await deps.LocationHasActiveMotionAlarmQuery.execute(
      command.payload.locationId,
    );

    if (locationHasActiveMotionAlarm) return;
  };
