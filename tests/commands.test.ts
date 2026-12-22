import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";

const commands = Object.entries(Facilities.Commands).filter(([_, value]) => typeof value === "string");

describe("commands", () => {
  test.each(commands)("%s", (name, command) => {
    expect(command).toEqual(name);
  });
});
