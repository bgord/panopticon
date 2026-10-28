import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.MotionAlarmDismissCommandType>;
};

export const MotionAlarmDismiss =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const userId = context.identity.authenticatedUserId();
    const motionAlarmId = v.parse(Facilities.VO.MotionAlarmId, params["motionAlarmId"]);

    const command = bg.command(
      Facilities.Commands.MotionAlarmDismissCommand,
      {
        revision: context.middleware.revision.fromWeakETag(),
        payload: { motionAlarmId, requesterId: userId },
      },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
