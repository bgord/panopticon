import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";

export type LocationAlarmSettingsEventType =
  | Facilities.Events.LocationAlarmSettingsCreatedEventType
  | Facilities.Events.LocationAlarmSettingsSimilarityThresholdChangedEventType;

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort };

export class LocationAlarmSettings {
  // Stryker disable all
  static readonly registry = new bg.EventValidatorRegistryAdapter<LocationAlarmSettingsEventType>({
    [Facilities.Events.LOCATION_ALARM_SETTINGS_CREATED_EVENT]:
      Facilities.Events.LocationAlarmSettingsCreatedEvent,
    [Facilities.Events.LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT]:
      Facilities.Events.LocationAlarmSettingsSimilarityThresholdChangedEvent,
  });
  // Stryker restore all

  static readonly DEFAULT_MOTION_ALARM_SIMILARITY_THRESHOLD = v.parse(
    Facilities.VO.MotionDetectionSimilarity,
    Facilities.VO.MotionAlarmSimilarityThresholdDefaultValue,
  );
  static readonly DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD = tools.Duration.Hours(3);
  static readonly LOOKBACK_MULTIPLIER = v.parse(tools.MultiplicationFactor, 1.5);

  readonly id: Facilities.VO.LocationAlarmSettingsIdType;
  public revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  facilityId?: Facilities.VO.FacilityIdType;
  locationid?: Facilities.VO.LocationIdType;
  ownerId?: Auth.VO.UserIdType;
  motionAlarmSimilarityThreshold?: Facilities.VO.MotionDetectionSimilarityType;
  motionAlarmEscalationThreshold?: tools.Duration;

  private readonly pending: Array<LocationAlarmSettingsEventType> = [];

  private constructor(
    id: Facilities.VO.LocationAlarmSettingsIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(
    id: Facilities.VO.LocationAlarmSettingsIdType,
    events: ReadonlyArray<LocationAlarmSettingsEventType>,
    deps: Dependencies,
  ): LocationAlarmSettings {
    const locationAlarmSettings = new LocationAlarmSettings(id, deps);
    events.forEach((event) => locationAlarmSettings.apply(event));

    return locationAlarmSettings;
  }

  static create(
    locationAlarmSettingsId: Facilities.VO.LocationAlarmSettingsIdType,
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    ownerId: Auth.VO.UserIdType,
    deps: Dependencies,
  ) {
    const locationAlarmSettings = new LocationAlarmSettings(locationAlarmSettingsId, deps);

    const event = bg.event(
      Facilities.Events.LocationAlarmSettingsCreatedEvent,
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
    motionAlarmSimilarityThreshold: Facilities.VO.MotionDetectionSimilarityType,
    requesterId: Auth.VO.UserIdType,
  ) {
    Facilities.Invariants.LocationAlarmSettingsChangeAllowed.enforce({ ownerId: this.ownerId, requesterId });
    Facilities.Invariants.LocationAlarmSettingsSimilarityThresholdHasChanged.enforce({
      current: this.motionAlarmSimilarityThreshold,
      incoming: motionAlarmSimilarityThreshold,
    });

    const event = bg.event(
      Facilities.Events.LocationAlarmSettingsSimilarityThresholdChangedEvent,
      LocationAlarmSettings.getStream(this.id),
      {
        locationAlarmSettingsId: this.id,
        locationId: this.locationid!,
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
      case Facilities.Events.LOCATION_ALARM_SETTINGS_CREATED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.facilityId = event.payload.facilityId;
        this.locationid = event.payload.locationId;
        this.ownerId = event.payload.ownerId;
        this.motionAlarmSimilarityThreshold = event.payload.motionAlarmSimilarityThreshold;
        this.motionAlarmEscalationThreshold = tools.Duration.Ms(event.payload.motionAlarmEscalationThreshold);
        break;
      }
      case Facilities.Events.LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.motionAlarmSimilarityThreshold = event.payload.motionAlarmSimilarityThreshold;
        break;
      }
    }
  }

  static getStream(id: Facilities.VO.LocationAlarmSettingsIdType) {
    return `location_alarm_settings_${id}`;
  }
}
