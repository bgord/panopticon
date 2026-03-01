import { describe, expect, test } from "bun:test";
import { FrameCaptureIntervalMinutes } from "+facilities/value-objects";

describe("FrameCaptureIntervalMinutes", () => {
  test("happy path", () => {
    expect(FrameCaptureIntervalMinutes.safeParse(1).success).toEqual(true);
    expect(FrameCaptureIntervalMinutes.safeParse(60).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => FrameCaptureIntervalMinutes.parse(null)).toThrow("frame.capture.interval.minutes.min.max");
  });

  test("rejects non-number - string", () => {
    expect(() => FrameCaptureIntervalMinutes.parse("123")).toThrow("frame.capture.interval.minutes.min.max");
  });

  test("rejects too small", () => {
    expect(() => FrameCaptureIntervalMinutes.parse(0)).toThrow("frame.capture.interval.minutes.min.max");
  });

  test("rejects too big", () => {
    expect(() => FrameCaptureIntervalMinutes.parse(61)).toThrow("frame.capture.interval.minutes.min.max");
  });
});
