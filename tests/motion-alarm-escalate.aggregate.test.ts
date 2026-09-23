import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("MotionAlarm.escalate", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.escalate(mocks.userId));

    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmEscalatedEvent]);
  });

  test("MotionAlarmBelongsToRequester - draft", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(mocks.motionAlarmId, [], deps);

    expect(() => motionAlarm.escalate(mocks.userId)).toThrow("motion.alarm.belongs.to.requester");
  });

  test("MotionAlarmBelongsToRequester - another user", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      deps,
    );

    expect(() => motionAlarm.escalate(mocks.anotherUserId)).toThrow("motion.alarm.belongs.to.requester");
  });

  test("MotionAlarmCanBeEscalated - resolved", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmResolvedEvent],
      deps,
    );

    expect(() => motionAlarm.escalate(mocks.userId)).toThrow("motion.alarm.can.be.escalated.error");
  });

  test("MotionAlarmCanBeEscalated - dismissed", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmDismissedEvent],
      deps,
    );

    expect(() => motionAlarm.escalate(mocks.userId)).toThrow("motion.alarm.can.be.escalated.error");
  });

  test("MotionAlarmCanBeEscalated - before escalation threshold", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedNowEvent],
      deps,
    );

    expect(() => motionAlarm.escalate(mocks.userId)).toThrow("motion.alarm.can.be.escalated.error");
  });
});
