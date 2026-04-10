import type * as bg from "@bgord/bun";
import { eq } from "drizzle-orm";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    Facilities.Events.FacilityCreatedEventType | Facilities.Events.FacilityDeletedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class FacilityProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.FACILITY_CREATED_EVENT,
      deps.EventHandler.handle(this.onFacilityCreatedEvent.bind(this)),
    );
    deps.EventBus.on(
      Facilities.Events.FACILITY_DELETED_EVENT,
      deps.EventHandler.handle(this.onFacilityDeletedEvent.bind(this)),
    );
  }

  async onFacilityCreatedEvent(event: Facilities.Events.FacilityCreatedEventType) {
    await db.insert(Schema.facilities).values({
      id: event.payload.facilityId,
      revision: event.revision,
      creatorId: event.payload.creatorId,
      createdAt: event.createdAt,
      name: event.payload.facilityName,
      status: Facilities.VO.FacilityStatusEnum.active,
    });
  }

  async onFacilityDeletedEvent(event: Facilities.Events.FacilityDeletedEventType) {
    await db.delete(Schema.facilities).where(eq(Schema.facilities.id, event.payload.facilityId));
  }
}
