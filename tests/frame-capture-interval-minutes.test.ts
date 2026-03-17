import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import { FrameCaptureIntervalMinutes } from "+facilities/value-objects";

describe("FrameCaptureIntervalMinutes", () => {
  test("happy path", () => {
    expect(v.safeParse(FrameCaptureIntervalMinutes, 1).success).toEqual(true);
    expect(v.safeParse(FrameCaptureIntervalMinutes, 60).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => v.parse(FrameCaptureIntervalMinutes, null)).toThrow(
      "frame.capture.interval.minutes.min.max",
    );
  });

  test("rejects non-number - string", () => {
    expect(() => v.parse(FrameCaptureIntervalMinutes, "123")).toThrow(
      "frame.capture.interval.minutes.min.max",
    );
  });

  test("rejects too small", () => {
    expect(() => v.parse(FrameCaptureIntervalMinutes, 0)).toThrow("frame.capture.interval.minutes.min.max");
  });

  test("rejects too big", () => {
    expect(() => v.parse(FrameCaptureIntervalMinutes, 61)).toThrow("frame.capture.interval.minutes.min.max");
  });
});
