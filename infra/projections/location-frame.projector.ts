import type * as bg from "@bgord/bun";
import { and, eq, inArray } from "drizzle-orm";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    Facilities.Events.LocationFrameCapturedEventV2Type | Facilities.Events.LocationFramesPurgedEventType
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

  async onLocationFrameCapturedEvent(event: Facilities.Events.LocationFrameCapturedEventV2Type) {
    await db.insert(Schema.locationFrames).values({
      key: event.payload.key,
      locationId: event.payload.locationId,
      facilityId: event.payload.facilityId,
      etag: event.payload.etag,
      capturedAt: event.payload.timestamp,
    });
  }

  async onLocationFramesPurgedEvent(event: Facilities.Events.LocationFramesPurgedEventType) {
    await db
      .delete(Schema.locationFrames)
      .where(
        and(
          eq(Schema.locationFrames.locationId, event.payload.locationId),
          inArray(Schema.locationFrames.key, event.payload.keys),
        ),
      );
  }
}
