import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";

export type LocationEventType =
  | Facilities.Events.LocationRegisteredEventType
  | Facilities.Events.LocationDeletedEventType
  | Facilities.Events.LocationFrameCapturedEventV2Type
  | Facilities.Events.LocationFrameCaptureIntervalChangedEventType
  | Facilities.Events.LocationFrameRetentionDurationChangedEventType
  | Facilities.Events.LocationArmedEventType
  | Facilities.Events.LocationDisarmedEventType
  | Facilities.Events.LocationSnapshotEventType;

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort };

export class Location {
  // Stryker disable all
  static readonly registry = new bg.EventValidatorRegistryAdapter<LocationEventType>({
    [Facilities.Events.LOCATION_REGISTERED_EVENT]: Facilities.Events.LocationRegisteredEvent,
    [Facilities.Events.LOCATION_DELETED_EVENT]: Facilities.Events.LocationDeletedEvent,
    [Facilities.Events.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT]:
      Facilities.Events.LocationFrameCaptureIntervalChangedEvent,
    [Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT]: Facilities.Events.LocationFrameCapturedEventV2,
    [Facilities.Events.LOCATION_ARMED_EVENT]: Facilities.Events.LocationArmedEvent,
    [Facilities.Events.LOCATION_DISARMED_EVENT]: Facilities.Events.LocationDisarmedEvent,
    [Facilities.Events.LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT]:
      Facilities.Events.LocationFrameRetentionDurationChangedEvent,
    [Facilities.Events.LOCATION_SNAPSHOT_EVENT]: Facilities.Events.LocationSnapshotEvent,
  });
  // Stryker restore all

  static readonly FRAME_CAPTURE_INTERVAL_TOLERANCE = tools.Duration.Seconds(10);

  readonly id: Facilities.VO.LocationIdType;
  public revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  status: Facilities.VO.LocationStatusEnum = Facilities.VO.LocationStatusEnum.draft;
  facilityId?: Facilities.VO.FacilityIdType;
  frameCaptureInterval?: Facilities.VO.FrameCaptureIntervalMinutesType;
  frameRetentionDuration?: Facilities.VO.FrameRetentionDurationDaysType;
  ingestionKeyHash?: bg.Hash;
  lastFrameCapturedAt?: tools.Timestamp;
  name?: Facilities.VO.LocationNameType;
  creatorId?: Auth.VO.UserIdType;

  private readonly pending: Array<LocationEventType> = [];

  private constructor(
    id: Facilities.VO.LocationIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(
    id: Facilities.VO.LocationIdType,
    events: ReadonlyArray<LocationEventType>,
    deps: Dependencies,
  ): Location {
    const location = new Location(id, deps);
    events.forEach((event) => location.apply(event));

    return location;
  }

  static register(
    locationId: Facilities.VO.LocationIdType,
    locationName: Facilities.VO.LocationNameType,
    facilityId: Facilities.VO.FacilityIdType,
    ingestionKeyHash: bg.HashValueType,
    creatorId: Auth.VO.UserIdType,
    deps: Dependencies,
  ) {
    const location = new Location(locationId, deps);

    const LocationRegisteredEvent = bg.event(
      Facilities.Events.LocationRegisteredEvent,
      Location.getStream(locationId),
      { locationId, locationName, facilityId, ingestionKeyHash, creatorId },
      deps,
    );

    location.record(LocationRegisteredEvent);

    return location;
  }

  arm(requesterId: Auth.VO.UserIdType) {
    Facilities.Invariants.LocationCanBeArmed.enforce({ status: this.status });

    const event = bg.event(
      Facilities.Events.LocationArmedEvent,
      Location.getStream(this.id),
      // biome-ignore lint: lint/style/noNonNullAssertion
      { facilityId: this.facilityId!, locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  disarm(requesterId: Auth.VO.UserIdType) {
    Facilities.Invariants.LocationCanBeDisarmed.enforce({ status: this.status });

    const event = bg.event(
      Facilities.Events.LocationDisarmedEvent,
      Location.getStream(this.id),
      // biome-ignore lint: lint/style/noNonNullAssertion
      { facilityId: this.facilityId!, locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  changeFrameCaptureInterval(
    frameCaptureIntervalMinutes: Facilities.VO.FrameCaptureIntervalMinutesType,
    requesterId: Auth.VO.UserIdType,
  ) {
    Facilities.Invariants.LocationCanBeChanged.enforce({ status: this.status });
    Facilities.Invariants.LocationFrameCaptureIntervalHasChanged.enforce({
      current: this.frameCaptureInterval,
      incoming: frameCaptureIntervalMinutes,
    });

    const event = bg.event(
      Facilities.Events.LocationFrameCaptureIntervalChangedEvent,
      Location.getStream(this.id),
      { frameCaptureIntervalMinutes, locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  changeFrameRetentionDuration(
    frameRetentionDurationDays: Facilities.VO.FrameRetentionDurationDaysType,
    requesterId: Auth.VO.UserIdType,
  ) {
    Facilities.Invariants.LocationCanBeChanged.enforce({ status: this.status });
    Facilities.Invariants.LocationFrameRetentionDurationHasChanged.enforce({
      incoming: frameRetentionDurationDays,
      current: this.frameRetentionDuration,
    });

    const event = bg.event(
      Facilities.Events.LocationFrameRetentionDurationChangedEvent,
      Location.getStream(this.id),
      { frameRetentionDurationDays, locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  delete(requesterId: Auth.VO.UserIdType) {
    Facilities.Invariants.LocationCanBeDeleted.enforce({ status: this.status });

    const event = bg.event(
      Facilities.Events.LocationDeletedEvent,
      Location.getStream(this.id),
      { locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  captureFrame(
    requestedIngestionKeyHash: bg.HashValueType,
    timestamp: tools.TimestampValueType,
    key: tools.ObjectKeyType,
    etag: bg.HashValueType,
  ) {
    Facilities.Invariants.LocationFrameCaptureAuthorization.enforce({
      requestedIngestionKeyHash,
      ingestionKeyHash: this.ingestionKeyHash,
    });
    Facilities.Invariants.LocationIsArmed.enforce({ status: this.status });
    Facilities.Invariants.LocationFrameCaptureIntervalElapsed.enforce({
      tolerance: Location.FRAME_CAPTURE_INTERVAL_TOLERANCE,
      timestamp,
      lastFrameCapturedAt: this.lastFrameCapturedAt,
      // biome-ignore lint: lint/style/noNonNullAssertion
      frameCaptureIntervalMinutes: this.frameCaptureInterval!,
    });

    const event = bg.event(
      Facilities.Events.LocationFrameCapturedEventV2,
      Location.getStream(this.id),
      // biome-ignore lint: lint/style/noNonNullAssertion
      {
        facilityId: this.facilityId!,
        frameCaptureIntervalMinutes: this.frameCaptureInterval!,
        locationId: this.id,
        timestamp,
        key,
        etag,
      },
      this.deps,
    );

    this.record(event);
  }

  pullEvents(): ReadonlyArray<LocationEventType> {
    const events = [...this.pending];

    this.pending.length = 0;

    return events;
  }

  private record(event: LocationEventType): void {
    this.apply(event);
    this.pending.push(event);
  }

  private apply(event: LocationEventType): void {
    switch (event.name) {
      case Facilities.Events.LOCATION_REGISTERED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.creatorId = event.payload.creatorId;
        this.facilityId = event.payload.facilityId;
        this.frameCaptureInterval = v.parse(
          Facilities.VO.FrameCaptureIntervalMinutes,
          Facilities.VO.FrameCaptureIntervalMinutesDefaultValue,
        );
        this.frameRetentionDuration = v.parse(
          Facilities.VO.FrameRetentionDurationDays,
          Facilities.VO.FrameRetentionDurationDaysDefaultValue,
        );
        this.ingestionKeyHash = bg.Hash.fromValue(event.payload.ingestionKeyHash);
        this.name = event.payload.locationName;
        this.status = Facilities.VO.LocationStatusEnum.disarmed;
        break;
      }

      case Facilities.Events.LOCATION_ARMED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = Facilities.VO.LocationStatusEnum.armed;
        break;
      }

      case Facilities.Events.LOCATION_DISARMED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = Facilities.VO.LocationStatusEnum.disarmed;
        break;
      }

      case Facilities.Events.LOCATION_DELETED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.facilityId = undefined;
        this.name = undefined;
        this.status = Facilities.VO.LocationStatusEnum.deleted;
        break;
      }

      case Facilities.Events.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.frameCaptureInterval = event.payload.frameCaptureIntervalMinutes;
        break;
      }

      case Facilities.Events.LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.frameRetentionDuration = event.payload.frameRetentionDurationDays;
        break;
      }

      case Facilities.Events.LOCATION_FRAME_CAPTURED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.lastFrameCapturedAt = tools.Timestamp.fromValue(event.payload.timestamp);
        break;
      }

      case Facilities.Events.LOCATION_SNAPSHOT_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = event.payload.status;
        this.facilityId = event.payload.facilityId;
        this.frameCaptureInterval = event.payload.frameCaptureInterval;
        this.frameRetentionDuration = event.payload.frameRetentionDuration;
        this.ingestionKeyHash = bg.Hash.fromValue(event.payload.ingestionKeyHash);
        this.lastFrameCapturedAt = tools.Timestamp.fromValue(event.payload.lastFrameCapturedAt);
        this.name = event.payload.name;
        this.creatorId = event.payload.creatorId;
        break;
      }
    }
  }

  static getStream(id: Facilities.VO.LocationIdType) {
    return `location_${id}`;
  }
}
