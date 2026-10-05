import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import type { EnvironmentResultType } from "+infra/env";
import { GetCorrespondingLocationFrameQuery } from "./get-corresponding-location-frame.adapter";
import { GetFacilityCountPerUserQuery } from "./get-facility-count-per-user.adapter";
import { GetLocationAlarmSettingsQuery } from "./get-location-alarm-settings.adapter";
import { GetLocationConfigurationQuery } from "./get-location-configuration.adapter";
import { GetLocationCountPerFacilityQuery } from "./get-location-count-per-facility.adapter";
import { GetLocationOwnerQuery } from "./get-location-owner.adapter";
import { ListExpiredLocationFramesQuery } from "./list-expired-location-frames.adapter";
import { ListFacilitiesForUserQuery } from "./list-facilities-for-user.adapter";
import { ListFacilityLocationIdsQuery } from "./list-facility-location-ids.adapter";
import { ListFacilityLocationsQuery } from "./list-facility-locations.adapter";
import { ListLocationFrameKeysQuery } from "./list-location-frame-keys.adapter";
import { ListLocationFramesQuery } from "./list-location-frames.adapter";
import { ListLocationMotionAlarmsQuery } from "./list-location-motion-alarms.adapter";
import { ListLocationsRetentionsQuery } from "./list-locations-retentions.adapter";
import { createListMotionAlarmsToEscalateQuery } from "./list-motion-alarms-to-escalate.adapter";
import { LocationFramesDeleter } from "./location-frames-deleter.adapter";
import { LocationHasActiveMotionAlarmQuery } from "./location-has-active-motion-alarm.adapter";
import { createLocationRepository } from "./location-repository.adapter";
import { createMotionDetector } from "./motion-detector.adapter";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  Logger: bg.LoggerPort;
  RemoteFileStorage: bg.RemoteFileStoragePort;
  EventStore: bg.EventStorePort<
    | Facilities.Aggregates.FacilityEventType
    | Facilities.Aggregates.LocationEventType
    | Facilities.Aggregates.MotionAlarmEventType
    | Facilities.Aggregates.LocationAlarmSettingsEventType
  >;
};

export function createFacilitiesAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    FacilityRepository: new bg.EventSourcedRepositoryAdapter(
      { aggregate: Facilities.Aggregates.Facility },
      deps,
    ),
    LocationRepository: createLocationRepository({ snapshot: tools.Int.positive(100) }, deps),
    MotionAlarmRepository: new bg.EventSourcedRepositoryAdapter(
      { aggregate: Facilities.Aggregates.MotionAlarm },
      deps,
    ),
    GetFacilityCountPerUserQuery,
    GetLocationCountPerFacilityQuery,
    ListFacilityLocationIdsQuery,
    ListLocationFrameKeysQuery,
    ListLocationsRetentionsQuery,
    ListExpiredLocationFramesQuery,
    ListFacilitiesForUserQuery,
    ListFacilityLocationsQuery,
    ListLocationFramesQuery,
    GetLocationConfigurationQuery,
    MotionDetector: createMotionDetector(Env, deps),
    GetCorrespondingLocationFrameQuery,
    LocationHasActiveMotionAlarmQuery,
    GetLocationOwnerQuery,
    ListLocationMotionAlarmsQuery,
    LocationFramesDeleter,
    ListMotionAlarmsToEscalateQuery: createListMotionAlarmsToEscalateQuery(deps),
    LocationAlarmSettingsRepository: new bg.EventSourcedRepositoryAdapter(
      { aggregate: Facilities.Aggregates.LocationAlarmSettings },
      deps,
    ),
    GetLocationAlarmSettingsQuery,
  };
}
