import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Facilities from "+facilities";

describe("LocationName", () => {
  test("happy path", () => {
    expect(v.safeParse(Facilities.VO.LocationName, "f".repeat(64)).success).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Facilities.VO.LocationName, null)).toThrow("location.name.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Facilities.VO.LocationName, 2024)).toThrow("location.name.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Facilities.VO.LocationName, "")).toThrow("location.name.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Facilities.VO.LocationName, "f".repeat(65))).toThrow("location.name.invalid");
  });

  test("rejects too short", () => {
    expect(() => v.parse(Facilities.VO.LocationName, "f".repeat(2))).toThrow("location.name.invalid");
  });
});
