import type * as bg from "@bgord/bun";
import { and, eq } from "drizzle-orm";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    Facilities.Aggregates.MotionAlarmEventType | Facilities.Events.LocationDeletedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class MotionAlarmProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.MOTION_ALARM_RAISED_EVENT,
      deps.EventHandler.handle(this.onMotionAlarmRaisedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.MOTION_ALARM_ESCALATED_EVENT,
      deps.EventHandler.handle(this.onMotionAlarmEscalatedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.MOTION_ALARM_RESOLVED_EVENT,
      deps.EventHandler.handle(this.onMotionAlarmResolvedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.MOTION_ALARM_DISMISSED_EVENT,
      deps.EventHandler.handle(this.onMotionAlarmDismissedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.LOCATION_DELETED_EVENT,
      deps.EventHandler.handle(this.onLocationDeletedEvent.bind(this)),
    );
  }

  async onMotionAlarmRaisedEvent(event: Facilities.Events.MotionAlarmRaisedEventV2Type) {
    await db.insert(Schema.motionAlarms).values({
      id: event.payload.motionAlarmId,
      revision: event.revision,
      facilityId: event.payload.facilityId,
      locationId: event.payload.locationId,
      ownerId: event.payload.ownerId,
      triggerFirst: event.payload.triggers[0],
      triggerSecond: event.payload.triggers[1],
      similarity: event.payload.similarity,
      motionAlarmSimilarityThreshold: event.payload.motionAlarmSimilarityThreshold,
      motionAlarmEscalationThreshold: event.payload.motionAlarmEscalationThreshold,
      status: Facilities.VO.MotionAlarmStatusEnum.raised,
      raisedAt: event.createdAt,
      detector: event.payload.detector,
    });
  }

  async onMotionAlarmEscalatedEvent(event: Facilities.Events.MotionAlarmEscalatedEventType) {
    await db
      .update(Schema.motionAlarms)
      .set({ status: Facilities.VO.MotionAlarmStatusEnum.escalated, revision: event.revision })
      .where(
        and(
          eq(Schema.motionAlarms.id, event.payload.motionAlarmId),
          eq(Schema.motionAlarms.ownerId, event.payload.ownerId),
        ),
      );
  }

  async onMotionAlarmResolvedEvent(event: Facilities.Events.MotionAlarmResolvedEventType) {
    await db
      .update(Schema.motionAlarms)
      .set({ status: Facilities.VO.MotionAlarmStatusEnum.resolved, revision: event.revision })
      .where(
        and(
          eq(Schema.motionAlarms.id, event.payload.motionAlarmId),
          eq(Schema.motionAlarms.ownerId, event.payload.ownerId),
        ),
      );
  }

  async onMotionAlarmDismissedEvent(event: Facilities.Events.MotionAlarmDismissedEventType) {
    await db
      .update(Schema.motionAlarms)
      .set({ status: Facilities.VO.MotionAlarmStatusEnum.dismissed, revision: event.revision })
      .where(
        and(
          eq(Schema.motionAlarms.id, event.payload.motionAlarmId),
          eq(Schema.motionAlarms.ownerId, event.payload.ownerId),
        ),
      );
  }

  async onLocationDeletedEvent(event: Facilities.Events.LocationDeletedEventType) {
    await db.delete(Schema.motionAlarms).where(eq(Schema.motionAlarms.locationId, event.payload.locationId));
  }
}
