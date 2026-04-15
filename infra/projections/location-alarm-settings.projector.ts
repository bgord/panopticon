import type * as bg from "@bgord/bun";
import { and, eq } from "drizzle-orm";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    Facilities.Aggregates.LocationAlarmSettingsEventType | Facilities.Events.LocationDeletedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class LocationAlarmSettingsProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_ALARM_SETTINGS_CREATED_EVENT,
      deps.EventHandler.handle(this.onLocationAlarmSettingsCreatedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT,
      deps.EventHandler.handle(this.onLocationAlarmSettingsSimilarityThresholdChangedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_DELETED_EVENT,
      deps.EventHandler.handle(this.onLocationDeletedEvent.bind(this)),
    );
  }

  async onLocationAlarmSettingsCreatedEvent(event: Facilities.Events.LocationAlarmSettingsCreatedEventType) {
    await db.insert(Schema.locationAlarmSettings).values({
      id: event.payload.locationAlarmSettingsId,
      revision: event.revision,
      facilityId: event.payload.facilityId,
      locationId: event.payload.locationId,
      ownerId: event.payload.ownerId,
      motionAlarmSimilarityThreshold: event.payload.motionAlarmSimilarityThreshold,
      motionAlarmEscalationThreshold: event.payload.motionAlarmEscalationThreshold,
      updatedAt: event.createdAt,
    });
  }

  async onLocationAlarmSettingsSimilarityThresholdChangedEvent(
    event: Facilities.Events.LocationAlarmSettingsSimilarityThresholdChangedEventType,
  ) {
    await db
      .update(Schema.locationAlarmSettings)
      .set({
        motionAlarmSimilarityThreshold: event.payload.motionAlarmSimilarityThreshold,
        revision: event.revision,
        updatedAt: event.createdAt,
      })
      .where(
        and(
          eq(Schema.locationAlarmSettings.id, event.payload.locationAlarmSettingsId),
          eq(Schema.locationAlarmSettings.locationId, event.payload.locationId),
          eq(Schema.locationAlarmSettings.facilityId, event.payload.facilityId),
          eq(Schema.locationAlarmSettings.ownerId, event.payload.ownerId),
        ),
      );
  }

  async onLocationDeletedEvent(event: Facilities.Events.LocationDeletedEventType) {
    await db
      .delete(Schema.locationAlarmSettings)
      .where(
        and(
          eq(Schema.locationAlarmSettings.locationId, event.payload.locationId),
          eq(Schema.locationAlarmSettings.ownerId, event.payload.requesterId),
        ),
      );
  }
}
