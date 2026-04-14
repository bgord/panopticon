import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";

type AcceptedEvent = bg.System.Events.HourHasPassedEventType;
type AcceptedJob = Facilities.Jobs.LocationFramesCleanupJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  Clock: bg.ClockPort;
  IdProvider: bg.IdProviderPort;
  EventHandler: bg.EventHandlerStrategy;
  ListArmedLocationsRetentionsQuery: Facilities.Queries.ListArmedLocationsRetentions;
};

export class LocationCleanupScheduler {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      bg.System.Events.HOUR_HAS_PASSED_EVENT,
      deps.EventHandler.handle(this.onHourHasPassedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onHourHasPassedEvent(_event: bg.System.Events.HourHasPassedEventType) {
    const locations = await this.deps.ListArmedLocationsRetentionsQuery.execute();

    for (const location of locations) {
      const job = bg.job(
        Facilities.Jobs.LocationFramesCleanupJobSchema,
        {
          locationId: location.id,
          cutoff: this.deps.Clock.now().subtract(tools.Duration.Days(location.frameRetentionDurationDays)).ms,
        },
        this.deps,
      );

      await this.deps.JobDispatcher.enqueue(job);
    }
  }
}
