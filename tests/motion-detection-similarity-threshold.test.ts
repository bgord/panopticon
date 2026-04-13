import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Facilities from "+facilities";

describe("MotionDetectionSimilarityThreshold", () => {
  test("happy path", () => {
    expect(v.safeParse(Facilities.VO.MotionDetectionSimilarityThreshold, 1).success).toEqual(true);
    expect(v.safeParse(Facilities.VO.MotionDetectionSimilarityThreshold, 99).success).toEqual(true);
  });

  test("rejects non-number - null", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectionSimilarityThreshold, null)).toThrow(
      "motion.detection.similarity.threshold.min.max",
    );
  });

  test("rejects non-number - string", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectionSimilarityThreshold, "123")).toThrow(
      "motion.detection.similarity.threshold.min.max",
    );
  });

  test("rejects too small", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectionSimilarityThreshold, 0)).toThrow(
      "motion.detection.similarity.threshold.min.max",
    );
  });

  test("rejects too big", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectionSimilarityThreshold, 100)).toThrow(
      "motion.detection.similarity.threshold.min.max",
    );
  });
});
