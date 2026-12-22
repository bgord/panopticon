import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";

const brands = Object.entries(Facilities.VO).flatMap(([name, value]) =>
  value instanceof Object && "pipe" in value
    ? value.pipe.filter((action) => action.type === "brand").map((action) => [name, action.name])
    : [],
);

describe("brands", () => {
  test.each(brands)("%s", (name, brand) => {
    expect(brand).toEqual(name);
  });
});
