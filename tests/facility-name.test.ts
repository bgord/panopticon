import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";

describe("FacilityName", () => {
  test("happy path", () => {
    expect(Facilities.VO.FacilityName.safeParse("f".repeat(64)).success).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => Facilities.VO.FacilityName.parse(null)).toThrow("facility.name.type");
  });

  test("rejects non-string - number", () => {
    expect(() => Facilities.VO.FacilityName.parse(2024)).toThrow("facility.name.type");
  });

  test("rejects empty", () => {
    expect(() => Facilities.VO.FacilityName.parse("")).toThrow("facility.name.invalid");
  });

  test("rejects too long", () => {
    expect(() => Facilities.VO.FacilityName.parse("f".repeat(65))).toThrow("facility.name.invalid");
  });

  test("rejects too short", () => {
    expect(() => Facilities.VO.FacilityName.parse("f".repeat(63))).toThrow("facility.name.invalid");
  });
});
