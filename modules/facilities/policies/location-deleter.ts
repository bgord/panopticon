import * as bg from "@bgord/bun";
import type * as Facilities from "+facilities";
import { LOCATION_DELETED_EVENT } from "../events/LOCATION_DELETED_EVENT";
import { LocationDeleteJobSchema } from "../jobs/LOCATION_DELETE_JOB";

type AcceptedEvent = Facilities.Events.LocationDeletedEventType;
type AcceptedJob = Facilities.Jobs.LocationDeleteJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  EventHandler: bg.EventHandlerStrategy;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
};

export class LocationDeleter {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      LOCATION_DELETED_EVENT,
      deps.EventHandler.handle(this.onLocationDeletedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationDeletedEvent(event: Facilities.Events.LocationDeletedEventType) {
    const job = bg.job(LocationDeleteJobSchema, { locationId: event.payload.locationId }, this.deps);

    await this.deps.JobDispatcher.enqueue(job);
  }
}
