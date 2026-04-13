import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type AcceptedEvent = Facilities.Events.LocationFrameCapturedEventType;

type Dependencies = { EventBus: bg.EventBusPort<AcceptedEvent>; EventHandler: bg.EventHandlerStrategy };

export class MotionDetection {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT,
      deps.EventHandler.handle(this.onFacilityDeleteEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onFacilityDeleteEvent(event: Facilities.Events.LocationFrameCapturedEventType) {}
}
