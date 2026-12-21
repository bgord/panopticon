import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Facilities from "+facilities";
import * as mocks from "./mocks";

describe("MOTION_ALARM_RAISED_EVENT", () => {
  test("upcaster - v1 to v2", () => {
    const payload = Facilities.Events.MotionAlarmRaisedEventEventUpcaster.config.upcast(
      mocks.GenericMotionAlarmRaisedEvent.payload,
    );

    expect(payload).toEqual({
      ...mocks.GenericMotionAlarmRaisedEvent.payload,
      detector: v.parse(Facilities.VO.MotionDetectorName, "sharp_v1"),
    });
  });
});
