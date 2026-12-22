import * as Facilities from "+facilities";
import type { BootstrapType } from "+infra/bootstrap";

export function registerSseHandlers({ Tools }: BootstrapType) {
  Tools.EventBus.on(
    Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT,
    Tools.EventHandler.handle(async (event) => {
      const identity = await Tools.HashContent.hash(event.payload.locationId);

      await Tools.SseRegistry.emit(identity.get(), event);
    }),
  );

  Tools.EventBus.on(
    Facilities.Events.MOTION_ALARM_RAISED_EVENT,
    Tools.EventHandler.handle(async (event) => {
      const identity = await Tools.HashContent.hash(event.payload.locationId);

      await Tools.SseRegistry.emit(identity.get(), event);
    }),
  );

  Tools.EventBus.on(
    Facilities.Events.MOTION_ALARM_ESCALATED_EVENT,
    Tools.EventHandler.handle(async (event) => {
      const identity = await Tools.HashContent.hash(event.payload.locationId);

      await Tools.SseRegistry.emit(identity.get(), event);
    }),
  );
}
