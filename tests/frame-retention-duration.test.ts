import { describe, expect, test } from "bun:test";
import { FrameRetentionDurationDays } from "+facilities/value-objects";

describe("FrameRetentionDurationDays", () => {
  test("happy path", () => {
    expect(FrameRetentionDurationDays.safeParse(1).success).toEqual(true);
    expect(FrameRetentionDurationDays.safeParse(7).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => FrameRetentionDurationDays.parse(null)).toThrow("frame.retention.duration.days.min.max");
  });

  test("rejects non-number - string", () => {
    expect(() => FrameRetentionDurationDays.parse("123")).toThrow("frame.retention.duration.days.min.max");
  });

  test("rejects too small", () => {
    expect(() => FrameRetentionDurationDays.parse(0)).toThrow("frame.retention.duration.days.min.max");
  });

  test("rejects too big", () => {
    expect(() => FrameRetentionDurationDays.parse(8)).toThrow("frame.retention.duration.days.min.max");
  });
});
