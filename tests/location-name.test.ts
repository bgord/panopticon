import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";

describe("LocationName", () => {
  test("happy path", () => {
    expect(Facilities.VO.LocationName.safeParse("f".repeat(64)).success).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => Facilities.VO.LocationName.parse(null)).toThrow("location.name.type");
  });

  test("rejects non-string - number", () => {
    expect(() => Facilities.VO.LocationName.parse(2024)).toThrow("location.name.type");
  });

  test("rejects empty", () => {
    expect(() => Facilities.VO.LocationName.parse("")).toThrow("location.name.invalid");
  });

  test("rejects too long", () => {
    expect(() => Facilities.VO.LocationName.parse("f".repeat(65))).toThrow("location.name.invalid");
  });

  test("rejects too short", () => {
    expect(() => Facilities.VO.LocationName.parse("f".repeat(2))).toThrow("location.name.invalid");
  });
});
