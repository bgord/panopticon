import type * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";
import { MotionAlarm } from "../aggregates/motion-alarm";
import { LocationMotionAlarmPresent } from "../invariants/location-motion-alarm-present";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  LocationHasActiveMotionAlarmQuery: Facilities.Queries.LocationHasActiveMotionAlarm;
  repo: Facilities.Ports.MotionAlarmRepositoryPort;
};

export const handleMotionAlarmRaiseCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.MotionAlarmRaiseCommandType) => {
    const hasActiveAlarms = await deps.LocationHasActiveMotionAlarmQuery.execute(command.payload.locationId);

    if (!LocationMotionAlarmPresent.passes({ hasActiveAlarms })) return;

    const motionAlarm = MotionAlarm.raise(
      command.payload.motionAlarmId,
      command.payload.facilityId,
      command.payload.locationId,
      command.payload.ownerId,
      command.payload.triggers,
      command.payload.similarity,
      command.payload.motionAlarmSimilarityThreshold,
      command.payload.motionAlarmEscalationThreshold,
      deps.Clock.now().ms,
      command.payload.detector,
      deps,
    );

    await deps.repo.save(motionAlarm);
  };
