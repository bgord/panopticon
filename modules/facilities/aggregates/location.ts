import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as z from "zod/v4";
import type * as Auth from "+auth";
import * as Events from "+facilities/events";
import * as Invariants from "+facilities/invariants";
import * as VO from "+facilities/value-objects";

export type LocationEvent = (typeof Location)["events"][number];
export type LocationEventType = z.infer<LocationEvent>;

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort };

export class Location {
  // Stryker disable all
  static readonly events = [
    Events.LocationRegisteredEvent,
    Events.LocationDeletedEvent,
    Events.LocationFrameCaptureIntervalChangedEvent,
    Events.LocationFrameCapturedEvent,
    Events.LocationArmedEvent,
    Events.LocationDisarmedEvent,
    Events.LocationFrameRetentionDurationChangedEvent,
  ];
  // Stryker restore all

  readonly id: VO.LocationIdType;
  public revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  private status: VO.LocationStatusEnum = VO.LocationStatusEnum.draft;
  facilityId?: VO.FacilityIdType;
  frameCaptureInterval?: VO.FrameCaptureIntervalMinutesType;
  frameRetentionDuration?: VO.FrameRetentionDurationDaysType;
  ingestionKeyHash?: bg.Hash;
  lastFrameCapturedAt?: tools.Timestamp;
  name?: VO.LocationNameType;
  creatorId?: Auth.VO.UserIdType;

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

    const LocationRegisteredEvent = Events.LocationRegisteredEvent.parse({
      ...bg.createEventEnvelope(Location.getStream(locationId), deps),
      name: Events.LOCATION_REGISTERED_EVENT,
      payload: { locationId, locationName, facilityId, ingestionKeyHash, creatorId },
    } satisfies Events.LocationRegisteredEventType);

    location.record(LocationRegisteredEvent);

    return location;
  }

  arm(requesterId: Auth.VO.UserIdType) {
    Invariants.LocationCanBeArmed.enforce({ status: this.status });

    const event = Events.LocationArmedEvent.parse({
      ...bg.createEventEnvelope(Location.getStream(this.id), this.deps),
      name: Events.LOCATION_ARMED_EVENT,
      payload: { facilityId: this.facilityId!, locationId: this.id, requesterId },
    } satisfies Events.LocationArmedEventType);

    this.record(event);
  }

  disarm(requesterId: Auth.VO.UserIdType) {
    Invariants.LocationCanBeDisarmed.enforce({ status: this.status });

    const event = Events.LocationDisarmedEvent.parse({
      ...bg.createEventEnvelope(Location.getStream(this.id), this.deps),
      name: Events.LOCATION_DISARMED_EVENT,
      payload: { facilityId: this.facilityId!, locationId: this.id, requesterId },
    } satisfies Events.LocationDisarmedEventType);

    this.record(event);
  }

  changeFrameCaptureInterval(
    frameCaptureIntervalMinutes: VO.FrameCaptureIntervalMinutesType,
    requesterId: Auth.VO.UserIdType,
  ) {
    Invariants.LocationCanBeChanged.enforce({ status: this.status });
    Invariants.LocationFrameCaptureIntervalHasChanged.enforce({
      current: this.frameCaptureInterval,
      incoming: frameCaptureIntervalMinutes,
    });

    const event = Events.LocationFrameCaptureIntervalChangedEvent.parse({
      ...bg.createEventEnvelope(Location.getStream(this.id), this.deps),
      name: Events.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT,
      payload: { frameCaptureIntervalMinutes, locationId: this.id, requesterId },
    } satisfies Events.LocationFrameCaptureIntervalChangedEventType);

    this.record(event);
  }

  changeFrameRetentionDuration(
    frameRetentionDurationDays: VO.FrameRetentionDurationDaysType,
    requesterId: Auth.VO.UserIdType,
  ) {
    Invariants.LocationCanBeChanged.enforce({ status: this.status });
    Invariants.LocationFrameRetentionDurationHasChanged.enforce({
      incoming: frameRetentionDurationDays,
      current: this.frameRetentionDuration,
    });

    const event = Events.LocationFrameRetentionDurationChangedEvent.parse({
      ...bg.createEventEnvelope(Location.getStream(this.id), this.deps),
      name: Events.LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT,
      payload: { frameRetentionDurationDays, locationId: this.id, requesterId },
    } satisfies Events.LocationFrameRetentionDurationChangedEventType);

    this.record(event);
  }

  delete(requesterId: Auth.VO.UserIdType) {
    Invariants.LocationCanBeDeleted.enforce({ status: this.status });

    const event = Events.LocationDeletedEvent.parse({
      ...bg.createEventEnvelope(Location.getStream(this.id), this.deps),
      name: Events.LOCATION_DELETED_EVENT,
      payload: { locationId: this.id, requesterId },
    } satisfies Events.LocationDeletedEventType);

    this.record(event);
  }

  captureFrame(
    requestedIngestionKeyHash: bg.HashValueType,
    timestamp: tools.TimestampValueType,
    key: tools.ObjectKeyType,
    etag: bg.HashValueType,
  ) {
    Invariants.LocationFrameCaptureAuthorization.enforce({
      requestedIngestionKeyHash,
      ingestionKeyHash: this.ingestionKeyHash,
    });
    Invariants.LocationIsArmed.enforce({ status: this.status });
    Invariants.LocationFrameCaptureIntervalElapsed.enforce({
      timestamp,
      lastFrameCapturedAt: this.lastFrameCapturedAt,
      frameCaptureIntervalMinutes: this.frameCaptureInterval!,
    });

    const event = Events.LocationFrameCapturedEvent.parse({
      ...bg.createEventEnvelope(Location.getStream(this.id), this.deps),
      name: Events.LOCATION_FRAME_CAPTURED_EVENT,
      payload: { facilityId: this.facilityId!, locationId: this.id, timestamp, key, etag },
    } satisfies Events.LocationFrameCapturedEventType);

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
      case Events.LOCATION_REGISTERED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.creatorId = event.payload.creatorId;
        this.facilityId = event.payload.facilityId;
        this.frameCaptureInterval = VO.FrameCaptureIntervalMinutes.parse(5);
        this.frameRetentionDuration = VO.FrameRetentionDurationDays.parse(1);
        this.ingestionKeyHash = bg.Hash.fromValue(event.payload.ingestionKeyHash);
        this.name = event.payload.locationName;
        this.status = VO.LocationStatusEnum.disarmed;
        break;
      }

      case Events.LOCATION_ARMED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = VO.LocationStatusEnum.armed;
        break;
      }

      case Events.LOCATION_DISARMED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = VO.LocationStatusEnum.disarmed;
        break;
      }

      case Events.LOCATION_DELETED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.facilityId = undefined;
        this.name = undefined;
        this.status = VO.LocationStatusEnum.deleted;
        break;
      }

      case Events.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.frameCaptureInterval = event.payload.frameCaptureIntervalMinutes;
        break;
      }

      case Events.LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.frameRetentionDuration = event.payload.frameRetentionDurationDays;
        break;
      }

      case Events.LOCATION_FRAME_CAPTURED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.lastFrameCapturedAt = tools.Timestamp.fromValue(event.payload.timestamp);
        break;
      }
    }
  }

  static getStream(id: VO.LocationIdType) {
    return `location_${id}`;
  }
}
