import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  EventBus: bg.EventBusPort<
    Facilities.Aggregates.LocationEventType | Facilities.Events.LocationFramesPurgedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class LocationProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_REGISTERED_EVENT,
      deps.EventHandler.handle(this.onLocationRegisteredEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_DELETED_EVENT,
      deps.EventHandler.handle(this.onLocationDeletedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT,
      deps.EventHandler.handle(this.onLocationFrameCapturedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT,
      deps.EventHandler.handle(this.onLocationFrameCaptureIntervalChanged.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT,
      deps.EventHandler.handle(this.onLocationFrameRetentionDurationChangedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_ARMED_EVENT,
      deps.EventHandler.handle(this.onLocationArmedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_DISARMED_EVENT,
      deps.EventHandler.handle(this.onLocationDisarmedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_FRAMES_PURGED_EVENT,
      deps.EventHandler.handle(this.onLocationFramesPurgedEvent.bind(this)),
    );
  }

  async onLocationRegisteredEvent(_event: Facilities.Events.LocationRegisteredEventType) {}

  async onLocationDeletedEvent(_event: Facilities.Events.LocationDeletedEventType) {}

  async onLocationFrameCapturedEvent(_event: Facilities.Events.LocationFrameCapturedEventType) {}

  async onLocationFrameCaptureIntervalChanged(
    _event: Facilities.Events.LocationFrameCaptureIntervalChangedEventType,
  ) {}

  async onLocationFrameRetentionDurationChangedEvent(
    _event: Facilities.Events.LocationFrameRetentionDurationChangedEventType,
  ) {}

  async onLocationArmedEvent(_event: Facilities.Events.LocationArmedEventType) {}

  async onLocationDisarmedEvent(_event: Facilities.Events.LocationDisarmedEventType) {}

  async onLocationFramesPurgedEvent(_event: Facilities.Events.LocationFramesPurgedEventType) {}
}
