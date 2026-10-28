import type * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Facilities.Ports.MotionAlarmRepositoryPort;
};

export const handleMotionAlarmDismissCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.MotionAlarmDismissCommandType) => {
    const motionAlarm = await deps.repo.load(command.payload.motionAlarmId);

    command.revision.validate(motionAlarm.revision.value);
    motionAlarm.dismiss(command.payload.requesterId);

    await deps.repo.save(motionAlarm);
  };
