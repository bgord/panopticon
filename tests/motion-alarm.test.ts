import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("MotionAlarm", async () => {
  const di = await bootstrap();

  test("build new aggregate", () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(mocks.motionAlarmId, [], di.Adapters.System);

    expect(motionAlarm.pullEvents()).toEqual([]);
  });

  test("raise", async () => {
    using _ = spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision);

    await bg.CorrelationStorage.run(mocks.correlationId, () => {
      const motionAlarm = Facilities.Aggregates.MotionAlarm.raise(
        mocks.motionAlarmId,
        mocks.facilityId,
        mocks.locationId,
        mocks.userId,
        [mocks.frameObjectKey, mocks.secondframeObjectKey],
        mocks.motionDetectionFullSimilarity,
        Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_SIMILARITY_THRESHOLD,
        Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD.ms,
        mocks.motionAlarmRaisedAt.ms,
        mocks.detector,
        di.Adapters.System,
      );

      expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmRaisedEvent]);
    });
  });

  test("escalate - MotionAlarmBelongsToRequester - draft", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(mocks.motionAlarmId, [], di.Adapters.System);

    expect(() => motionAlarm.resolve(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmBelongsToRequester.error,
    );
  });

  test("escalate - MotionAlarmBelongsToRequester - another user", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.resolve(mocks.anotherUserId)).toThrow(
      Facilities.Invariants.MotionAlarmBelongsToRequester.error,
    );
  });

  test("escalate - MotionAlarmCanBeEscalated - resolved", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmResolvedEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.escalate(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmCanBeEscalated.error,
    );
  });

  test("escalate - MotionAlarmCanBeEscalated - dismissed", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmDismissedEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.escalate(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmCanBeEscalated.error,
    );
  });

  test("escalate - MotionAlarmCanBeEscalated - before escalation threshold", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedNowEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.escalate(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmCanBeEscalated.error,
    );
  });

  test("escalate", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.escalate(mocks.userId));

    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmEscalatedEvent]);
  });

  test("resolve - MotionAlarmIsActionable - draft", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(mocks.motionAlarmId, [], di.Adapters.System);

    expect(() => motionAlarm.resolve(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmBelongsToRequester.error,
    );
  });

  test("resolve - MotionAlarmBelongsToRequester - another user", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.resolve(mocks.anotherUserId)).toThrow(
      Facilities.Invariants.MotionAlarmBelongsToRequester.error,
    );
  });

  test("resolve - MotionAlarmIsActionable - resolved", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmResolvedEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.resolve(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmIsActionable.error,
    );
  });

  test("resolve - MotionAlarmIsActionable - dismissed", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmDismissedEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.resolve(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmIsActionable.error,
    );
  });

  test("resolve - raised", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.resolve(mocks.userId));

    expect(motionAlarm.status).toEqual(Facilities.VO.MotionAlarmStatusEnum.resolved);
    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmResolvedEvent]);
  });

  test("resolve - escalated", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmEscalatedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.resolve(mocks.userId));

    expect(motionAlarm.status).toEqual(Facilities.VO.MotionAlarmStatusEnum.resolved);
    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmResolvedEvent]);
  });

  test("dismiss - MotionAlarmIsActionable - draft", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(mocks.motionAlarmId, [], di.Adapters.System);

    expect(() => motionAlarm.dismiss(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmBelongsToRequester.error,
    );
  });

  test("dismiss - MotionAlarmBelongsToRequester - another user", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.dismiss(mocks.anotherUserId)).toThrow(
      Facilities.Invariants.MotionAlarmBelongsToRequester.error,
    );
  });

  test("dismiss - MotionAlarmIsActionable - resolved", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmResolvedEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.dismiss(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmIsActionable.error,
    );
  });

  test("dismiss - MotionAlarmIsActionable - dismissed", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmDismissedEvent],
      di.Adapters.System,
    );

    expect(() => motionAlarm.dismiss(mocks.userId)).toThrow(
      Facilities.Invariants.MotionAlarmIsActionable.error,
    );
  });

  test("dismiss - raised", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.dismiss(mocks.userId));

    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmDismissedEvent]);
  });

  test("dismiss - escalated", async () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(
      mocks.motionAlarmId,
      [mocks.GenericMotionAlarmRaisedEvent, mocks.GenericMotionAlarmEscalatedEvent],
      di.Adapters.System,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => motionAlarm.dismiss(mocks.userId));

    expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmDismissedEvent]);
  });
});
