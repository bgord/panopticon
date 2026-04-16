import type * as bg from "@bgord/bun";
import { eq } from "drizzle-orm";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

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
      Facilities.Events.LOCATION_SNAPSHOT_EVENT,
      deps.EventHandler.handle(this.onLocationSnapshotEvent.bind(this)),
    );
  }

  async onLocationRegisteredEvent(event: Facilities.Events.LocationRegisteredEventType) {
    await db.insert(Schema.locations).values({
      id: event.payload.locationId,
      revision: event.revision,
      facilityId: event.payload.facilityId,
      name: event.payload.locationName,
      creatorId: event.payload.creatorId,
      createdAt: event.createdAt,
      ingestionKeyHash: event.payload.ingestionKeyHash,
      status: Facilities.VO.LocationStatusEnum.disarmed,
      frameRetentionDurationDays: Facilities.VO.FrameRetentionDurationDaysDefaultValue,
      frameCaptureIntervalMinutes: Facilities.VO.FrameCaptureIntervalMinutesDefaultValue,
      lastFrameCapturedAt: null,
    });
  }

  async onLocationDeletedEvent(event: Facilities.Events.LocationDeletedEventType) {
    await db.delete(Schema.locations).where(eq(Schema.locations.id, event.payload.locationId));
  }

  async onLocationFrameCapturedEvent(event: Facilities.Events.LocationFrameCapturedEventV2Type) {
    await db
      .update(Schema.locations)
      .set({ lastFrameCapturedAt: event.payload.timestamp, revision: event.revision })
      .where(eq(Schema.locations.id, event.payload.locationId));
  }

  async onLocationFrameCaptureIntervalChanged(
    event: Facilities.Events.LocationFrameCaptureIntervalChangedEventType,
  ) {
    await db
      .update(Schema.locations)
      .set({
        frameCaptureIntervalMinutes: event.payload.frameCaptureIntervalMinutes,
        revision: event.revision,
      })
      .where(eq(Schema.locations.id, event.payload.locationId));
  }

  async onLocationFrameRetentionDurationChangedEvent(
    event: Facilities.Events.LocationFrameRetentionDurationChangedEventType,
  ) {
    await db
      .update(Schema.locations)
      .set({ frameRetentionDurationDays: event.payload.frameRetentionDurationDays, revision: event.revision })
      .where(eq(Schema.locations.id, event.payload.locationId));
  }

  async onLocationArmedEvent(event: Facilities.Events.LocationArmedEventType) {
    await db
      .update(Schema.locations)
      .set({
        status: Facilities.VO.LocationStatusEnum.armed,
        revision: event.revision,
      })
      .where(eq(Schema.locations.id, event.payload.locationId));
  }

  async onLocationDisarmedEvent(event: Facilities.Events.LocationDisarmedEventType) {
    await db
      .update(Schema.locations)
      .set({ status: Facilities.VO.LocationStatusEnum.disarmed, revision: event.revision })
      .where(eq(Schema.locations.id, event.payload.locationId));
  }

  async onLocationSnapshotEvent(event: Facilities.Events.LocationSnapshotEventType) {
    await db
      .update(Schema.locations)
      .set({ revision: event.revision })
      .where(eq(Schema.locations.id, event.payload.id));
  }
}
