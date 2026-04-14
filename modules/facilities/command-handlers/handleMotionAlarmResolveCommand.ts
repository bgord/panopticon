import type * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Facilities.Ports.MotionAlarmRepositoryPort;
};

export const handleMotionAlarmResolveCommand =
  (_deps: Dependencies) => async (_command: Facilities.Commands.MotionAlarmResolveCommandType) => {};
