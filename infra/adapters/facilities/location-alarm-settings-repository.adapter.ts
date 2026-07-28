import type * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Facilities.Aggregates.LocationAlarmSettingsEventType>;
};

class LocationAlarmSettingsRepositoryInternal
  implements Facilities.Ports.LocationAlarmSettingsRepositoryPort
{
  constructor(private readonly deps: Dependencies) {}

  async load(
    id: Facilities.VO.LocationAlarmSettingsIdType,
  ): Promise<Facilities.Aggregates.LocationAlarmSettings> {
    const history = await this.deps.EventStore.find(
      Facilities.Aggregates.LocationAlarmSettings.registry,
      Facilities.Aggregates.LocationAlarmSettings.getStream(id),
    );
    return Facilities.Aggregates.LocationAlarmSettings.build(id, history, this.deps);
  }

  async save(aggregate: Facilities.Aggregates.LocationAlarmSettings): Promise<void> {
    await this.deps.EventStore.save(aggregate.pullEvents());
  }
}

export function createLocationAlarmSettingsRepository(
  deps: Dependencies,
): Facilities.Ports.LocationAlarmSettingsRepositoryPort {
  return new LocationAlarmSettingsRepositoryInternal(deps);
}
