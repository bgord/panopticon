import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("MotionAlarm.dismiss", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path - raised", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.dismiss(mocks.userId));

    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmDismissedEvent]);
  });

  test("happy path - escalated", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmEscalatedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.dismiss(mocks.userId));

    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmDismissedEvent]);
  });

  test("MotionAlarmBelongsToRequester - draft", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(mocks.motionAlarmId, [], deps);

    expect(() => motionAlarm.dismiss(mocks.userId)).toThrow("motion.alarm.belongs.to.requester");
  });

  test("MotionAlarmBelongsToRequester - another user", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      deps,
    );

    expect(() => motionAlarm.dismiss(mocks.anotherUserId)).toThrow("motion.alarm.belongs.to.requester");
  });

  test("MotionAlarmIsActionable - resolved", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmResolvedEvent],
      deps,
    );

    expect(() => motionAlarm.dismiss(mocks.userId)).toThrow("motion.alarm.is.actionable");
  });

  test("MotionAlarmIsActionable - dismissed", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmDismissedEvent],
      deps,
    );

    expect(() => motionAlarm.dismiss(mocks.userId)).toThrow("motion.alarm.is.actionable");
  });
});
