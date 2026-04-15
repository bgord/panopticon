import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("MotionAlarmEscalator", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const saga = new Facilities.Sagas.MotionAlarmEscalator({
    ...di.Adapters.System,
    ...di.Tools,
    ListMotionAlarmsToEscalateQuery: di.Adapters.Facilities.ListMotionAlarmsToEscalateQuery,
  });

  test("onHourHasPassedEvent - no motion alarms", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Facilities.ListMotionAlarmsToEscalateQuery, "execute")).mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });
});
