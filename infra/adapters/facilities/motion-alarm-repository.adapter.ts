import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Facilities.Aggregates.MotionAlarmEventType>;
};

class MotionAlarmRepositoryInternal implements Facilities.Ports.MotionAlarmRepositoryPort {
  constructor(private readonly deps: Dependencies) {}

  async load(id: Facilities.VO.MotionAlarmIdType): Promise<Facilities.Aggregates.MotionAlarm> {
    const history = await this.deps.EventStore.find(
      Facilities.Aggregates.MotionAlarm.registry,
      Facilities.Aggregates.MotionAlarm.getStream(id),
    );
    return Facilities.Aggregates.MotionAlarm.build(id, history, this.deps);
  }

  async save(aggregate: Facilities.Aggregates.MotionAlarm): Promise<void> {
    await this.deps.EventStore.save(aggregate.pullEvents());
  }
}

export function createMotionAlarmRepository(deps: Dependencies): Facilities.Ports.MotionAlarmRepositoryPort {
  return new MotionAlarmRepositoryInternal(deps);
}
