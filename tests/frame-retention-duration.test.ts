import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import { FrameRetentionDurationDays } from "+facilities/value-objects";

describe("FrameRetentionDurationDays", () => {
  test("happy path", () => {
    expect(v.safeParse(FrameRetentionDurationDays, 1).success).toEqual(true);
    expect(v.safeParse(FrameRetentionDurationDays, 7).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => v.parse(FrameRetentionDurationDays, null)).toThrow("frame.retention.duration.days.min.max");
  });

  test("rejects non-number - string", () => {
    expect(() => v.parse(FrameRetentionDurationDays, "123")).toThrow("frame.retention.duration.days.min.max");
  });

  test("rejects too small", () => {
    expect(() => v.parse(FrameRetentionDurationDays, 0)).toThrow("frame.retention.duration.days.min.max");
  });

  test("rejects too big", () => {
    expect(() => v.parse(FrameRetentionDurationDays, 8)).toThrow("frame.retention.duration.days.min.max");
  });
});
