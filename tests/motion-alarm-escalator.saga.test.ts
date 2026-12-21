import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("MotionAlarmEscalator", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const saga = new Facilities.Sagas.MotionAlarmEscalator(
    { EMAIL_FROM: di.Env.EMAIL_FROM },
    {
      ...di.Adapters.System,
      ...di.Tools,
      JobDispatcher: di.Tools.JobDispatcher,
      UserContactOHQ: di.Adapters.Auth.UserContactOHQ,
      ListMotionAlarmsToEscalateQuery: di.Adapters.Facilities.ListMotionAlarmsToEscalateQuery,
    },
  );

  test("onHourHasPassedEvent - no motion alarms", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Facilities.ListMotionAlarmsToEscalateQuery, "execute")).mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - before escalation threshold", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValueOnce([mocks.GenericMotionAlarmRaisedNowEvent]),
    );
    spies
      .use(spyOn(di.Adapters.Facilities.ListMotionAlarmsToEscalateQuery, "execute"))
      .mockResolvedValue([mocks.motionAlarm]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision));
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValueOnce([mocks.GenericMotionAlarmRaisedEvent]),
    );
    spies
      .use(spyOn(di.Adapters.Facilities.ListMotionAlarmsToEscalateQuery, "execute"))
      .mockResolvedValue([mocks.motionAlarmToEscalate]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericMotionAlarmEscalatedEvent]);
  });

  test("onHourHasPassedEvent - revision mismatch", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Tools.EventStore, "find").mockResolvedValueOnce([mocks.GenericMotionAlarmRaisedEvent]),
    );
    spies
      .use(spyOn(di.Adapters.Facilities.ListMotionAlarmsToEscalateQuery, "execute"))
      .mockResolvedValue([{ ...mocks.motionAlarmToEscalate, revision: v.parse(tools.RevisionValue, 99) }]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("onMotionAlarmEscalatedEvent - no contact", async () => {
    using _ = spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(undefined);
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onMotionAlarmEscalatedEvent(mocks.GenericMotionAlarmEscalatedEvent),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onMotionAlarmEscalatedEvent", async () => {
    using _ = spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(mocks.contact);
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onMotionAlarmEscalatedEvent(mocks.GenericMotionAlarmEscalatedEvent),
    );

    expect(enqueue).toHaveBeenCalledWith(mocks.SendEmailJobMotionAlarmEscalated);
  });

  test("subscribes to HOUR_HAS_PASSED_EVENT", () => {
    using on = spyOn(di.Tools.EventBus, "on");

    new Facilities.Sagas.MotionAlarmEscalator(
      { EMAIL_FROM: di.Env.EMAIL_FROM },
      {
        ...di.Adapters.System,
        ...di.Tools,
        JobDispatcher: di.Tools.JobDispatcher,
        UserContactOHQ: di.Adapters.Auth.UserContactOHQ,
        ListMotionAlarmsToEscalateQuery: di.Adapters.Facilities.ListMotionAlarmsToEscalateQuery,
      },
    );

    expect(on).toHaveBeenCalledWith("HOUR_HAS_PASSED_EVENT", expect.any(Function));
  });
});
