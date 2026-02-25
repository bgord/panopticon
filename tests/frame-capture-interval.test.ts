import { describe, expect, test } from "bun:test";
import { FrameCaptureInterval } from "+facilities/value-objects";

describe("FrameCaptureInterval", () => {
  test("happy path", () => {
    expect(FrameCaptureInterval.safeParse(1).success).toEqual(true);
    expect(FrameCaptureInterval.safeParse(60).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => FrameCaptureInterval.parse(null)).toThrow("frame.capture.interval.min.max");
  });

  test("rejects non-number - string", () => {
    expect(() => FrameCaptureInterval.parse("123")).toThrow("frame.capture.interval.min.max");
  });

  test("rejects too small", () => {
    expect(() => FrameCaptureInterval.parse(0)).toThrow("frame.capture.interval.min.max");
  });

  test("rejects too big", () => {
    expect(() => FrameCaptureInterval.parse(61)).toThrow("frame.capture.interval.min.max");
  });
});
