import type * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Facilities.Ports.MotionAlarmRepositoryPort;
};

export const handleMotionAlarmEscalateCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.MotionAlarmEscalateCommandType) => {
    const motionAlarm = await deps.repo.load(command.payload.motionAlarmId);

    command.revision.validate(motionAlarm.revision.value);
    motionAlarm.escalate(command.payload.requesterId);

    await deps.repo.save(motionAlarm);
  };
