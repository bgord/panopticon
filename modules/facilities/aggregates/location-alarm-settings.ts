import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Events from "+facilities/events";
import * as Invariants from "+facilities/invariants";
import * as VO from "+facilities/value-objects";

export type LocationAlarmSettingsEventType =
  | Events.LocationAlarmSettingsCreatedEventType
  | Events.LocationAlarmSettingsSimilarityThresholdChangedEventType;

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
};

export class LocationAlarmSettings {
  // Stryker disable all
  static readonly registry = new bg.EventValidatorRegistryAdapter<LocationAlarmSettingsEventType>({
    [Events.LOCATION_ALARM_SETTINGS_CREATED_EVENT]: Events.LocationAlarmSettingsCreatedEvent,
    [Events.LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT]:
      Events.LocationAlarmSettingsSimilarityThresholdChangedEvent,
  });
  // Stryker restore all

  static readonly DEFAULT_MOTION_ALARM_SIMILARITY_THRESHOLD = v.parse(
    VO.MotionDetectionSimilarity,
    VO.MotionAlarmSimilarityThresholdDefaultValue,
  );
  static readonly DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD = tools.Duration.Hours(3);
  static readonly LOOKBACK_MULTIPLIER = v.parse(tools.MultiplicationFactor, 1.5);

  readonly id: VO.LocationAlarmSettingsIdType;
  public revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  facilityId?: VO.FacilityIdType;
  locationId?: VO.LocationIdType;
  ownerId?: Auth.VO.UserIdType;
  motionAlarmSimilarityThreshold?: VO.MotionDetectionSimilarityType;
  motionAlarmEscalationThreshold?: tools.Duration;

  private readonly pending: Array<LocationAlarmSettingsEventType> = [];

  private constructor(
    id: VO.LocationAlarmSettingsIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(
    id: VO.LocationAlarmSettingsIdType,
    events: ReadonlyArray<LocationAlarmSettingsEventType>,
    deps: Dependencies,
  ): LocationAlarmSettings {
    const locationAlarmSettings = new LocationAlarmSettings(id, deps);
    events.forEach((event) => locationAlarmSettings.apply(event));

    return locationAlarmSettings;
  }

  static create(
    locationAlarmSettingsId: VO.LocationAlarmSettingsIdType,
    facilityId: VO.FacilityIdType,
    locationId: VO.LocationIdType,
    ownerId: Auth.VO.UserIdType,
    deps: Dependencies,
  ) {
    const locationAlarmSettings = new LocationAlarmSettings(locationAlarmSettingsId, deps);

    const event = bg.event(
      Events.LocationAlarmSettingsCreatedEvent,
      LocationAlarmSettings.getStream(locationAlarmSettingsId),
      {
        locationAlarmSettingsId,
        facilityId,
        locationId,
        ownerId,
        motionAlarmSimilarityThreshold: LocationAlarmSettings.DEFAULT_MOTION_ALARM_SIMILARITY_THRESHOLD,
        motionAlarmEscalationThreshold: LocationAlarmSettings.DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD.ms,
      },
      deps,
    );

    locationAlarmSettings.record(event);

    return locationAlarmSettings;
  }

  changeMotionAlarmSimilarityThreshold(
    motionAlarmSimilarityThreshold: VO.MotionDetectionSimilarityType,
    requesterId: Auth.VO.UserIdType,
  ) {
    Invariants.LocationAlarmSettingsChangeAllowed.enforce({ ownerId: this.ownerId, requesterId });
    Invariants.LocationAlarmSettingsSimilarityThresholdHasChanged.enforce({
      current: this.motionAlarmSimilarityThreshold,
      incoming: motionAlarmSimilarityThreshold,
    });

    const event = bg.event(
      Events.LocationAlarmSettingsSimilarityThresholdChangedEvent,
      LocationAlarmSettings.getStream(this.id),
      {
        locationAlarmSettingsId: this.id,
        locationId: this.locationId!,
        facilityId: this.facilityId!,
        ownerId: this.ownerId!,
        motionAlarmSimilarityThreshold,
      },
      this.deps,
    );

    this.record(event);
  }

  pullEvents(): ReadonlyArray<LocationAlarmSettingsEventType> {
    const events = [...this.pending];

    this.pending.length = 0;

    return events;
  }

  private record(event: LocationAlarmSettingsEventType): void {
    this.apply(event);
    this.pending.push(event);
  }

  private apply(event: LocationAlarmSettingsEventType): void {
    switch (event.name) {
      case Events.LOCATION_ALARM_SETTINGS_CREATED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.facilityId = event.payload.facilityId;
        this.locationId = event.payload.locationId;
        this.ownerId = event.payload.ownerId;
        this.motionAlarmSimilarityThreshold = event.payload.motionAlarmSimilarityThreshold;
        this.motionAlarmEscalationThreshold = tools.Duration.Ms(event.payload.motionAlarmEscalationThreshold);
        break;
      }
      case Events.LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.motionAlarmSimilarityThreshold = event.payload.motionAlarmSimilarityThreshold;
        break;
      }
    }
  }

  static getStream(id: VO.LocationAlarmSettingsIdType): bg.EventStreamType {
    return v.parse(bg.EventStream, `location_alarm_settings_${id}`);
  }
}
