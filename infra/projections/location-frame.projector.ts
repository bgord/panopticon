import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  EventBus: bg.EventBusPort<
    Facilities.Events.LocationFrameCapturedEventType | Facilities.Events.LocationFramesPurgedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class LocationFrameProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT,
      deps.EventHandler.handle(this.onLocationFrameCapturedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAMES_PURGED_EVENT,
      deps.EventHandler.handle(this.onLocationFramesPurgedEvent.bind(this)),
    );
  }

  async onLocationFrameCapturedEvent(_event: Facilities.Events.LocationFrameCapturedEventType) {}

  async onLocationFramesPurgedEvent(_event: Facilities.Events.LocationFramesPurgedEventType) {}
}
