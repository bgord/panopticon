import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Facilities from "+facilities";

describe("FrameRetentionDurationDays", () => {
  test("happy path", () => {
    expect(v.safeParse(Facilities.VO.FrameRetentionDurationDays, 1).success).toEqual(true);
    expect(v.safeParse(Facilities.VO.FrameRetentionDurationDays, 7).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => v.parse(Facilities.VO.FrameRetentionDurationDays, null)).toThrow(
      "frame.retention.duration.days.min.max",
    );
  });

  test("rejects non-number - string", () => {
    expect(() => v.parse(Facilities.VO.FrameRetentionDurationDays, "123")).toThrow(
      "frame.retention.duration.days.min.max",
    );
  });

  test("rejects too small", () => {
    expect(() => v.parse(Facilities.VO.FrameRetentionDurationDays, 0)).toThrow(
      "frame.retention.duration.days.min.max",
    );
  });

  test("rejects too big", () => {
    expect(() => v.parse(Facilities.VO.FrameRetentionDurationDays, 8)).toThrow(
      "frame.retention.duration.days.min.max",
    );
  });
});
