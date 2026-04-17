import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Facilities from "+facilities";

describe("MotionDetectorName", () => {
  test("happy path", () => {
    expect(v.safeParse(Facilities.VO.MotionDetectorName, "f".repeat(64)).success).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectorName, null)).toThrow("motion.detector.name.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectorName, 2024)).toThrow("motion.detector.name.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectorName, "")).toThrow("motion.detector.name.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectorName, "f".repeat(65))).toThrow(
      "motion.detector.name.invalid",
    );
  });

  test("rejects too short", () => {
    expect(() => v.parse(Facilities.VO.MotionDetectorName, "f".repeat(2))).toThrow(
      "motion.detector.name.invalid",
    );
  });
});
