import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import * as mocks from "./mocks";

describe("FrameKeyFactory", () => {
  test("stable", () => {
    expect(
      Facilities.VO.FrameKeyFactory.stable(mocks.userId, mocks.facilityId, mocks.locationId, mocks.T0.ms),
    ).toEqual(mocks.frameObjectKey);
  });
});
