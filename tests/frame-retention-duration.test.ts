import { describe, expect, test } from "bun:test";
import { FrameRetentionDuration } from "+facilities/value-objects";

describe("FrameRetentionDuration", () => {
  test("happy path", () => {
    expect(FrameRetentionDuration.safeParse(1).success).toEqual(true);
    expect(FrameRetentionDuration.safeParse(7).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => FrameRetentionDuration.parse(null)).toThrow("frame.retention.duration.min.max");
  });

  test("rejects non-number - string", () => {
    expect(() => FrameRetentionDuration.parse("123")).toThrow("frame.retention.duration.min.max");
  });

  test("rejects too small", () => {
    expect(() => FrameRetentionDuration.parse(0)).toThrow("frame.retention.duration.min.max");
  });

  test("rejects too big", () => {
    expect(() => FrameRetentionDuration.parse(8)).toThrow("frame.retention.duration.min.max");
  });
});
