import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import * as mocks from "./mocks";

describe("MotionAlarmActions", () => {
  test("draft", () => {
    const actions = new Facilities.Services.MotionAlarmActions({
      status: Facilities.VO.MotionAlarmStatusEnum.draft,
    });

    expect(actions.calculate()).toEqual({
      resolve: mocks.actionUnavailable,
      dismiss: mocks.actionUnavailable,
    });
  });

  test("raised", () => {
    const actions = new Facilities.Services.MotionAlarmActions({
      status: Facilities.VO.MotionAlarmStatusEnum.raised,
    });

    expect(actions.calculate()).toEqual({ resolve: mocks.actionAvailable, dismiss: mocks.actionAvailable });
  });

  test("escalated", () => {
    const actions = new Facilities.Services.MotionAlarmActions({
      status: Facilities.VO.MotionAlarmStatusEnum.escalated,
    });

    expect(actions.calculate()).toEqual({ resolve: mocks.actionAvailable, dismiss: mocks.actionAvailable });
  });

  test("resolved", () => {
    const actions = new Facilities.Services.MotionAlarmActions({
      status: Facilities.VO.MotionAlarmStatusEnum.resolved,
    });

    expect(actions.calculate()).toEqual({
      resolve: mocks.actionUnavailable,
      dismiss: mocks.actionUnavailable,
    });
  });

  test("dismissed", () => {
    const actions = new Facilities.Services.MotionAlarmActions({
      status: Facilities.VO.MotionAlarmStatusEnum.dismissed,
    });

    expect(actions.calculate()).toEqual({
      resolve: mocks.actionUnavailable,
      dismiss: mocks.actionUnavailable,
    });
  });
});
