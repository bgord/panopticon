import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";

type AcceptedEvent = bg.History.Events.HistoryPopulatedEventType | bg.History.Events.HistoryClearedEventType;

type Dependencies = {
  EventStore: bg.EventStorePort<AcceptedEvent>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  Sleeper: bg.SleeperPort;
};

class HistoryWriterEventStore implements bg.History.Ports.HistoryWriterPort {
  constructor(private readonly deps: Dependencies) {}

  async populate(history: Omit<bg.History.VO.HistoryType, "id">): Promise<void> {
    const event = bg.event(
      bg.History.Events.HistoryPopulatedEvent,
      `history_${history.subject}`,
      { ...history, id: v.parse(bg.History.VO.HistoryId, this.deps.IdProvider.generate()) },
      this.deps,
    );

    await this.deps.Sleeper.wait(tools.Duration.Ms(10));
    await this.deps.EventStore.save([event]);
  }

  async clear(subject: bg.History.VO.HistorySubjectType): Promise<void> {
    const event = bg.event(
      bg.History.Events.HistoryClearedEvent,
      `history_${subject}`,
      { subject },
      this.deps,
    );

    await this.deps.Sleeper.wait(tools.Duration.Ms(10));
    await this.deps.EventStore.save([event]);
  }
}

export function createHistoryWriter(deps: Dependencies): bg.History.Ports.HistoryWriterPort {
  return new HistoryWriterEventStore(deps);
}
