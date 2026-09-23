import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Facilities from "+facilities";

describe("FrameCaptureIntervalMinutes", () => {
  test("happy path", () => {
    expect(v.safeParse(Facilities.VO.FrameCaptureIntervalMinutes, 1).success).toEqual(true);
    expect(v.safeParse(Facilities.VO.FrameCaptureIntervalMinutes, 60).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => v.parse(Facilities.VO.FrameCaptureIntervalMinutes, null)).toThrow(
      "frame.capture.interval.minutes.min.max",
    );
  });

  test("rejects non-number - string", () => {
    expect(() => v.parse(Facilities.VO.FrameCaptureIntervalMinutes, "123")).toThrow(
      "frame.capture.interval.minutes.min.max",
    );
  });

  test("rejects too small", () => {
    expect(() => v.parse(Facilities.VO.FrameCaptureIntervalMinutes, 0)).toThrow(
      "frame.capture.interval.minutes.min.max",
    );
  });

  test("rejects too big", () => {
    expect(() => v.parse(Facilities.VO.FrameCaptureIntervalMinutes, 61)).toThrow(
      "frame.capture.interval.minutes.min.max",
    );
  });
});
