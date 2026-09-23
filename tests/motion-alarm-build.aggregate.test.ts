import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("MotionAlarm.build", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", () => {
    const motionAlarm = Facilities.Aggregates.MotionAlarm.build(mocks.motionAlarmId, [], deps);

    expect(motionAlarm.pullEvents()).toEqual([]);
  });
});
