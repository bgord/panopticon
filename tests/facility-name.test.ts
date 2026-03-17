import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Facilities from "+facilities";

describe("FacilityName", () => {
  test("happy path", () => {
    expect(v.safeParse(Facilities.VO.FacilityName, "f".repeat(64)).success).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Facilities.VO.FacilityName, null)).toThrow("facility.name.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Facilities.VO.FacilityName, 2024)).toThrow("facility.name.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Facilities.VO.FacilityName, "")).toThrow("facility.name.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Facilities.VO.FacilityName, "f".repeat(65))).toThrow("facility.name.invalid");
  });

  test("rejects too short", () => {
    expect(() => v.parse(Facilities.VO.FacilityName, "f".repeat(2))).toThrow("facility.name.invalid");
  });
});
