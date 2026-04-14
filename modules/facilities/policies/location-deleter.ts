import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type AcceptedEvent = Facilities.Events.LocationDeletedEventType;
type AcceptedJob = Facilities.Jobs.LocationDeleteJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  JobQueue: bg.JobDispatcherPort<AcceptedJob>;
  EventHandler: bg.EventHandlerStrategy;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
};

export class LocationDeleter {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_DELETED_EVENT,
      deps.EventHandler.handle(this.onLocationDeletedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationDeletedEvent(event: Facilities.Events.LocationDeletedEventType) {
    const job = bg.job(
      Facilities.Jobs.LocationDeleteJobSchema,
      { locationId: event.payload.locationId },
      this.deps,
    );

    await this.deps.JobQueue.enqueue(job);
  }
}
