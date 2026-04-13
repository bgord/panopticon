import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type AcceptedEvent = Facilities.Events.LocationFrameCapturedEventType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  GetCorrespondingLocationFrameQuery: Facilities.Queries.GetCorrespondingLocationFrame;
};

export class MotionDetection {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT,
      deps.EventHandler.handle(this.onFacilityDeleteEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onFacilityDeleteEvent(event: Facilities.Events.LocationFrameCapturedEventType) {
    const correspondingFrame = await this.deps.GetCorrespondingLocationFrameQuery.execute(
      event.payload.locationId,
      event.payload.frameCaptureIntervalMinutes,
      event.payload.key,
      event.payload.timestamp,
    );

    if (!correspondingFrame) return;
  }
}
