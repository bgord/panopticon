import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Facilities from "+facilities";

describe("MotionDetectionSimilarity", () => {
  test("happy path", () => {
    expect(v.safeParse(Facilities.VO.MotionDetectionSimilarity, 0).success).toEqual(true);
    expect(v.safeParse(Facilities.VO.MotionDetectionSimilarity, 100).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectionSimilarity, null)).toThrow(
      "motion.detection.similarity.min.max",
    );
  });

  test("rejects non-number - string", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectionSimilarity, "123")).toThrow(
      "motion.detection.similarity.min.max",
    );
  });

  test("rejects too small", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectionSimilarity, -1)).toThrow(
      "motion.detection.similarity.min.max",
    );
  });

  test("rejects too big", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectionSimilarity, 101)).toThrow(
      "motion.detection.similarity.min.max",
    );
  });
});
