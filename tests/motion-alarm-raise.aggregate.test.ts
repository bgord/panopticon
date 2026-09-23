import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("MotionAlarm.raise", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", async () => {
    using _ = spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision);

    await bg.CorrelationStorage.run(mocks.correlationId, () => {
      const motionAlarm = Facilities.Aggregates.MotionAlarm.raise(
        mocks.motionAlarmId,
        mocks.facilityId,
        mocks.locationId,
        mocks.userId,
        [mocks.frameObjectKey, mocks.secondFrameObjectKey],
        mocks.motionDetectionFullSimilarity,
        Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_SIMILARITY_THRESHOLD,
        Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD.ms,
        mocks.motionAlarmRaisedAt.ms,
        mocks.detector,
        deps,
      );

      expect(motionAlarm.pullEvents()).toEqual([mocks.GenericMotionAlarmRaisedEvent]);
    });
  });
});
