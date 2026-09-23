import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("LocationConfiguration", async () => {
  const di = await bootstrap();

  test("accepting - no frames", () => {
    const config = Facilities.Services.LocationConfiguration.fromSnapshot(
      { ...mocks.location, status: Facilities.VO.LocationStatusEnum.armed, lastFrameCapturedAt: null },
      di.Adapters.System,
    );

    expect(config.value).toEqual({
      revision: mocks.location.revision,
      nextFrameAcceptedAt: di.Adapters.System.Clock.now().ms,
    });
  });

  test("accepting - has frames", () => {
    const config = Facilities.Services.LocationConfiguration.fromSnapshot(
      { ...mocks.location, status: Facilities.VO.LocationStatusEnum.armed },
      di.Adapters.System,
    );

    expect(config.value).toEqual({
      revision: mocks.location.revision,
      nextFrameAcceptedAt: di.Adapters.System.Clock.now()
        .add(tools.Duration.Minutes(mocks.location.frameCaptureIntervalMinutes))
        .subtract(Facilities.Aggregates.Location.FRAME_CAPTURE_INTERVAL_TOLERANCE).ms,
    });
  });

  test("not accepting", () => {
    const config = Facilities.Services.LocationConfiguration.fromSnapshot(mocks.location, di.Adapters.System);

    expect(config.value).toEqual({ revision: mocks.location.revision, nextFrameAcceptedAt: null });
  });
});
