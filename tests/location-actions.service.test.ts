import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import * as mocks from "./mocks";

describe("LocationActions", () => {
  test("draft", () => {
    const actions = new Facilities.Services.LocationActions({
      status: Facilities.VO.LocationStatusEnum.draft,
    });

    expect(actions.calculate()).toEqual({ arm: mocks.actionUnavailable, disarm: mocks.actionUnavailable });
  });

  test("disarmed", () => {
    const actions = new Facilities.Services.LocationActions({
      status: Facilities.VO.LocationStatusEnum.disarmed,
    });

    expect(actions.calculate()).toEqual({ arm: mocks.actionAvailable, disarm: mocks.actionUnavailable });
  });

  test("armed", () => {
    const actions = new Facilities.Services.LocationActions({
      status: Facilities.VO.LocationStatusEnum.armed,
    });

    expect(actions.calculate()).toEqual({ arm: mocks.actionUnavailable, disarm: mocks.actionAvailable });
  });

  test("deleted", () => {
    const actions = new Facilities.Services.LocationActions({
      status: Facilities.VO.LocationStatusEnum.deleted,
    });

    expect(actions.calculate()).toEqual({ arm: mocks.actionUnavailable, disarm: mocks.actionUnavailable });
  });
});
