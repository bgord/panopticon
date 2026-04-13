import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type AcceptedEvent = Facilities.Events.LocationFrameCapturedEventType;

type Config = {
  motionDetectionSimilarityThreshold: Facilities.VO.MotionDetectionSimilarityThresholdType;
};

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  GetCorrespondingLocationFrameQuery: Facilities.Queries.GetCorrespondingLocationFrame;
  MotionDetector: Facilities.Ports.MotionDetector;
};

export class MotionDetection {
  // Stryker disable all
  constructor(
    private readonly config: Config,
    private readonly deps: Dependencies,
  ) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT,
      deps.EventHandler.handle(this.onLocationFrameCapturedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationFrameCapturedEvent(event: Facilities.Events.LocationFrameCapturedEventType) {
    const correspondingFrame = await this.deps.GetCorrespondingLocationFrameQuery.execute(
      event.payload.locationId,
      event.payload.frameCaptureIntervalMinutes,
      event.payload.key,
      event.payload.timestamp,
    );

    if (!correspondingFrame) return;

    const motionDetected = await this.deps.MotionDetector.detect(
      event.payload.key,
      correspondingFrame,
      this.config.motionDetectionSimilarityThreshold,
    );

    if (!motionDetected) return;
  }
}
