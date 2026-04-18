import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";

type Dependencies = { Clock: bg.ClockPort };

type LocationConfigurationType = {
  revision: Facilities.VO.LocationSnapshot["revision"];
  nextFrameAcceptedAt: tools.TimestampValueType | null;
};

export class LocationConfiguration {
  private constructor(readonly value: LocationConfigurationType) {}

  static fromSnapshot(location: Facilities.VO.LocationSnapshot, deps: Dependencies): LocationConfiguration {
    const accepting = location.status === Facilities.VO.LocationStatusEnum.armed;

    if (!accepting)
      return new LocationConfiguration({ revision: location.revision, nextFrameAcceptedAt: null });

    const nextFrameAcceptedAt = location.lastFrameCapturedAt
      ? tools.Timestamp.fromValue(location.lastFrameCapturedAt)
          .add(tools.Duration.Minutes(location.frameCaptureIntervalMinutes))
          .subtract(Facilities.Aggregates.Location.FRAME_CAPTURE_INTERVAL_TOLERANCE)
      : deps.Clock.now();

    return new LocationConfiguration({
      revision: location.revision,
      nextFrameAcceptedAt: nextFrameAcceptedAt.ms,
    });
  }
}
