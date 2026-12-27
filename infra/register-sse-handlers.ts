import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import type { BootstrapType } from "+infra/bootstrap";

export function registerSseHandlers({ Tools }: BootstrapType) {
  // The label has to match the segment the subscription is resolved with
  const { label } = new bg.SubjectSegmentParamStrategy("locationId");

  const resolve = (locationId: Facilities.VO.LocationIdType) =>
    new bg.SubjectApplicationResolver([{ label, create: () => locationId }], Tools).resolve();

  Tools.EventBus.on(
    Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT,
    Tools.EventHandler.handle(async (event) => {
      const subject = await resolve(event.payload.locationId);

      await Tools.SseRegistry.emit(subject.hex.get(), event);
    }),
  );

  Tools.EventBus.on(
    Facilities.Events.MOTION_ALARM_RAISED_EVENT,
    Tools.EventHandler.handle(async (event) => {
      const subject = await resolve(event.payload.locationId);

      await Tools.SseRegistry.emit(subject.hex.get(), event);
    }),
  );

  Tools.EventBus.on(
    Facilities.Events.MOTION_ALARM_ESCALATED_EVENT,
    Tools.EventHandler.handle(async (event) => {
      const subject = await resolve(event.payload.locationId);

      await Tools.SseRegistry.emit(subject.hex.get(), event);
    }),
  );
}
