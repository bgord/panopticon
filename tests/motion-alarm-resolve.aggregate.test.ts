import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("MotionAlarm.resolve", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path - raised", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.resolve(mocks.userId));

    expect(motionAlarm["status"]).toEqual(Facilities.VO.MotionAlarmStatusEnum.resolved);
    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmResolvedEvent]);
  });

  test("happy path - escalated", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmEscalatedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.resolve(mocks.userId));

    expect(motionAlarm["status"]).toEqual(Facilities.VO.MotionAlarmStatusEnum.resolved);
    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmResolvedEvent]);
  });

  test("MotionAlarmBelongsToRequester - draft", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(mocks.motionAlarmId, [], deps);

    expect(() => motionAlarm.resolve(mocks.userId)).toThrow("motion.alarm.belongs.to.requester");
  });

  test("MotionAlarmBelongsToRequester - another user", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      deps,
    );

    expect(() => motionAlarm.resolve(mocks.anotherUserId)).toThrow("motion.alarm.belongs.to.requester");
  });

  test("MotionAlarmIsActionable - resolved", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmResolvedEvent],
      deps,
    );

    expect(() => motionAlarm.resolve(mocks.userId)).toThrow("motion.alarm.is.actionable");
  });

  test("MotionAlarmIsActionable - dismissed", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmDismissedEvent],
      deps,
    );

    expect(() => motionAlarm.resolve(mocks.userId)).toThrow("motion.alarm.is.actionable");
  });
});
