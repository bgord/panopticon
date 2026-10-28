import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Events from "+facilities/events";
import * as Invariants from "+facilities/invariants";
import * as VO from "+facilities/value-objects";

export type LocationEventType =
  | Events.LocationRegisteredEventType
  | Events.LocationDeletedEventType
  | Events.LocationFrameCapturedEventV2Type
  | Events.LocationFrameCaptureIntervalChangedEventType
  | Events.LocationFrameRetentionDurationChangedEventType
  | Events.LocationArmedEventType
  | Events.LocationDisarmedEventType
  | Events.LocationSnapshotEventType;

type LocationState = {
  facilityId: VO.FacilityIdType;
  ingestionKeyHash: bg.Hash;
  name: VO.LocationNameType;
  creatorId: Auth.VO.UserIdType;
};

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
};

export class Location {
  // Stryker disable all
  static readonly registry = new bg.EventValidatorRegistryAdapter<LocationEventType>({
    [Events.LOCATION_REGISTERED_EVENT]: Events.LocationRegisteredEvent,
    [Events.LOCATION_DELETED_EVENT]: Events.LocationDeletedEvent,
    [Events.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT]: Events.LocationFrameCaptureIntervalChangedEvent,
    [Events.LOCATION_FRAME_CAPTURED_EVENT]: Events.LocationFrameCapturedEventV2,
    [Events.LOCATION_ARMED_EVENT]: Events.LocationArmedEvent,
    [Events.LOCATION_DISARMED_EVENT]: Events.LocationDisarmedEvent,
    [Events.LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT]:
      Events.LocationFrameRetentionDurationChangedEvent,
    [Events.LOCATION_SNAPSHOT_EVENT]: Events.LocationSnapshotEvent,
  });
  // Stryker restore all

  static readonly FRAME_CAPTURE_INTERVAL_TOLERANCE = tools.Duration.Seconds(15);

  readonly id: VO.LocationIdType;
  public revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  private status: VO.LocationStatusEnum = VO.LocationStatusEnum.draft;
  private state?: LocationState;
  private frameCaptureInterval: VO.FrameCaptureIntervalMinutesType = VO.FrameCaptureIntervalMinutesDefault;
  private frameRetentionDuration: VO.FrameRetentionDurationDaysType = VO.FrameRetentionDurationDaysDefault;
  private lastFrameCapturedAt?: tools.Timestamp;

  private readonly pending: Array<LocationEventType> = [];

  private constructor(
    id: VO.LocationIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(
    id: VO.LocationIdType,
    events: ReadonlyArray<LocationEventType>,
    deps: Dependencies,
  ): Location {
    const location = new Location(id, deps);
    events.forEach((event) => location.apply(event));

    return location;
  }

  static register(
    locationId: VO.LocationIdType,
    locationName: VO.LocationNameType,
    facilityId: VO.FacilityIdType,
    ingestionKeyHash: bg.HashValueType,
    creatorId: Auth.VO.UserIdType,
    deps: Dependencies,
  ) {
    const location = new Location(locationId, deps);

    const LocationRegisteredEvent = bg.event(
      Events.LocationRegisteredEvent,
      Location.getStream(locationId),
      { locationId, locationName, facilityId, ingestionKeyHash, creatorId },
      deps,
    );

    location.record(LocationRegisteredEvent);

    return location;
  }

  arm(requesterId: Auth.VO.UserIdType) {
    Invariants.LocationIsOwnedByRequester.enforce({ creatorId: this.state?.creatorId, requesterId });
    Invariants.LocationCanBeArmed.enforce({ status: this.status });
    const { location } = Invariants.LocationExists.enforce({ location: this.state });

    const event = bg.event(
      Events.LocationArmedEvent,
      Location.getStream(this.id),
      { facilityId: location.facilityId, locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  disarm(requesterId: Auth.VO.UserIdType) {
    Invariants.LocationIsOwnedByRequester.enforce({ creatorId: this.state?.creatorId, requesterId });
    Invariants.LocationCanBeDisarmed.enforce({ status: this.status });
    const { location } = Invariants.LocationExists.enforce({ location: this.state });

    const event = bg.event(
      Events.LocationDisarmedEvent,
      Location.getStream(this.id),
      { facilityId: location.facilityId, locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  changeFrameCaptureInterval(
    frameCaptureIntervalMinutes: VO.FrameCaptureIntervalMinutesType,
    requesterId: Auth.VO.UserIdType,
  ) {
    Invariants.LocationIsOwnedByRequester.enforce({ creatorId: this.state?.creatorId, requesterId });
    Invariants.LocationCanBeChanged.enforce({ status: this.status });
    Invariants.LocationFrameCaptureIntervalHasChanged.enforce({
      current: this.frameCaptureInterval,
      incoming: frameCaptureIntervalMinutes,
    });

    const event = bg.event(
      Events.LocationFrameCaptureIntervalChangedEvent,
      Location.getStream(this.id),
      { frameCaptureIntervalMinutes, locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  changeFrameRetentionDuration(
    frameRetentionDurationDays: VO.FrameRetentionDurationDaysType,
    requesterId: Auth.VO.UserIdType,
  ) {
    Invariants.LocationIsOwnedByRequester.enforce({ creatorId: this.state?.creatorId, requesterId });
    Invariants.LocationCanBeChanged.enforce({ status: this.status });
    Invariants.LocationFrameRetentionDurationHasChanged.enforce({
      incoming: frameRetentionDurationDays,
      current: this.frameRetentionDuration,
    });

    const event = bg.event(
      Events.LocationFrameRetentionDurationChangedEvent,
      Location.getStream(this.id),
      { frameRetentionDurationDays, locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  delete(requesterId: Auth.VO.UserIdType) {
    Invariants.LocationIsOwnedByRequester.enforce({ creatorId: this.state?.creatorId, requesterId });
    Invariants.LocationCanBeDeleted.enforce({ status: this.status });

    const event = bg.event(
      Events.LocationDeletedEvent,
      Location.getStream(this.id),
      { locationId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  ensureCanCaptureFrame(requestedIngestionKeyHash: bg.HashValueType, timestamp: tools.TimestampValueType) {
    Invariants.LocationFrameCaptureAuthorization.enforce({
      requestedIngestionKeyHash,
      ingestionKeyHash: this.state?.ingestionKeyHash,
    });
    Invariants.LocationIsArmed.enforce({ status: this.status });
    Invariants.LocationFrameCaptureIntervalElapsed.enforce({
      tolerance: Location.FRAME_CAPTURE_INTERVAL_TOLERANCE,
      timestamp,
      lastFrameCapturedAt: this.lastFrameCapturedAt,
      frameCaptureIntervalMinutes: this.frameCaptureInterval,
    });
  }

  frameKey(timestamp: tools.TimestampValueType): tools.ObjectKeyType {
    const { location } = Invariants.LocationExists.enforce({ location: this.state });

    return VO.FrameKeyFactory.stable(location.creatorId, location.facilityId, this.id, timestamp);
  }

  captureFrame(
    requestedIngestionKeyHash: bg.HashValueType,
    timestamp: tools.TimestampValueType,
    key: tools.ObjectKeyType,
    etag: bg.HashValueType,
  ) {
    this.ensureCanCaptureFrame(requestedIngestionKeyHash, timestamp);
    const { location } = Invariants.LocationExists.enforce({ location: this.state });

    const event = bg.event(
      Events.LocationFrameCapturedEventV2,
      Location.getStream(this.id),
      {
        facilityId: location.facilityId,
        frameCaptureIntervalMinutes: this.frameCaptureInterval,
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
    this.revision = new tools.Revision(event.revision ?? this.revision.next().value);

    switch (event.name) {
      case Events.LOCATION_REGISTERED_EVENT: {
        this.state = {
          creatorId: event.payload.creatorId,
          facilityId: event.payload.facilityId,
          ingestionKeyHash: bg.Hash.fromValue(event.payload.ingestionKeyHash),
          name: event.payload.locationName,
        };
        this.status = VO.LocationStatusEnum.disarmed;
        break;
      }

      case Events.LOCATION_ARMED_EVENT: {
        this.status = VO.LocationStatusEnum.armed;
        break;
      }

      case Events.LOCATION_DISARMED_EVENT: {
        this.status = VO.LocationStatusEnum.disarmed;
        break;
      }

      case Events.LOCATION_DELETED_EVENT: {
        this.status = VO.LocationStatusEnum.deleted;
        break;
      }

      case Events.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT: {
        this.frameCaptureInterval = event.payload.frameCaptureIntervalMinutes;
        break;
      }

      case Events.LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT: {
        this.frameRetentionDuration = event.payload.frameRetentionDurationDays;
        break;
      }

      case Events.LOCATION_FRAME_CAPTURED_EVENT: {
        this.lastFrameCapturedAt = tools.Timestamp.fromValueSafe(event.payload.timestamp);
        break;
      }

      case Events.LOCATION_SNAPSHOT_EVENT: {
        this.status = event.payload.status;
        this.state = {
          creatorId: event.payload.creatorId,
          facilityId: event.payload.facilityId,
          ingestionKeyHash: bg.Hash.fromValue(event.payload.ingestionKeyHash),
          name: event.payload.name,
        };
        this.frameCaptureInterval = event.payload.frameCaptureInterval;
        this.frameRetentionDuration = event.payload.frameRetentionDuration;
        this.lastFrameCapturedAt =
          event.payload.lastFrameCapturedAt === null
            ? undefined
            : tools.Timestamp.fromValueSafe(event.payload.lastFrameCapturedAt);
        break;
      }
    }
  }

  toSnapshot(): Events.LocationSnapshotEventType["payload"] | null {
    if (this.status === VO.LocationStatusEnum.deleted) return null;

    const { location } = Invariants.LocationExists.enforce({ location: this.state });

    return {
      id: this.id,
      revision: this.revision.value,
      status: this.status,
      facilityId: location.facilityId,
      frameCaptureInterval: this.frameCaptureInterval,
      frameRetentionDuration: this.frameRetentionDuration,
      ingestionKeyHash: location.ingestionKeyHash.get(),
      lastFrameCapturedAt: this.lastFrameCapturedAt?.ms ?? null,
      name: location.name,
      creatorId: location.creatorId,
    };
  }

  static getStream(id: VO.LocationIdType): bg.EventStreamType {
    return v.parse(bg.EventStream, `location_${id}`);
  }
}
