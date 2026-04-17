import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";

export type MotionAlarmEventType =
  | Facilities.Events.MotionAlarmRaisedEventV2Type
  | Facilities.Events.MotionAlarmEscalatedEventType
  | Facilities.Events.MotionAlarmResolvedEventType
  | Facilities.Events.MotionAlarmDismissedEventType;

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort };

export class MotionAlarm {
  // Stryker disable all
  static readonly registry = new bg.EventValidatorRegistryAdapter<MotionAlarmEventType>({
    [Facilities.Events.MOTION_ALARM_RAISED_EVENT]: Facilities.Events.MotionAlarmRaisedEventV2,
    [Facilities.Events.MOTION_ALARM_ESCALATED_EVENT]: Facilities.Events.MotionAlarmEscalatedEvent,
    [Facilities.Events.MOTION_ALARM_RESOLVED_EVENT]: Facilities.Events.MotionAlarmResolvedEvent,
    [Facilities.Events.MOTION_ALARM_DISMISSED_EVENT]: Facilities.Events.MotionAlarmDismissedEvent,
  });
  // Stryker restore all

  readonly id: Facilities.VO.MotionAlarmIdType;
  public revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  status: Facilities.VO.MotionAlarmStatusEnum = Facilities.VO.MotionAlarmStatusEnum.draft;
  facilityId?: Facilities.VO.FacilityIdType;
  locationid?: Facilities.VO.LocationIdType;
  ownerId?: Auth.VO.UserIdType;
  triggers?: [tools.ObjectKeyType, tools.ObjectKeyType];
  motionAlarmEscalationThreshold?: tools.Duration;
  raisedAt?: tools.TimestampValueType;
  detector?: Facilities.VO.MotionDetectorNameType;

  private readonly pending: Array<MotionAlarmEventType> = [];

  private constructor(
    id: Facilities.VO.MotionAlarmIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(
    id: Facilities.VO.MotionAlarmIdType,
    events: ReadonlyArray<MotionAlarmEventType>,
    deps: Dependencies,
  ): MotionAlarm {
    const motionAlarm = new MotionAlarm(id, deps);
    events.forEach((event) => motionAlarm.apply(event));

    return motionAlarm;
  }

  static raise(
    motionAlarmId: Facilities.VO.MotionAlarmIdType,
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    ownerId: Auth.VO.UserIdType,
    triggers: [tools.ObjectKeyType, tools.ObjectKeyType],
    similarity: Facilities.VO.MotionDetectionSimilarityType,
    motionAlarmSimilarityThreshold: Facilities.VO.MotionDetectionSimilarityType,
    motionAlarmEscalationThreshold: tools.DurationMsType,
    raisedAt: tools.TimestampValueType,
    detector: Facilities.VO.MotionDetectorNameType,
    deps: Dependencies,
  ) {
    const motionAlarm = new MotionAlarm(motionAlarmId, deps);

    const event = bg.event(
      Facilities.Events.MotionAlarmRaisedEventV2,
      MotionAlarm.getStream(motionAlarmId),
      {
        detector,
        motionAlarmId,
        facilityId,
        locationId,
        ownerId,
        triggers,
        similarity,
        motionAlarmSimilarityThreshold,
        motionAlarmEscalationThreshold,
        raisedAt,
      },
      deps,
    );

    motionAlarm.record(event);

    return motionAlarm;
  }

  escalate(requesterId: Auth.VO.UserIdType) {
    Facilities.Invariants.MotionAlarmBelongsToRequester.enforce({ ownerId: this.ownerId!, requesterId });
    Facilities.Invariants.MotionAlarmCanBeEscalated.enforce({
      motionAlarmEscalationThreshold: this.motionAlarmEscalationThreshold!,
      status: this.status,
      raisedAt: this.raisedAt!,
      now: this.deps.Clock.now(),
    });

    const event = bg.event(
      Facilities.Events.MotionAlarmEscalatedEvent,
      MotionAlarm.getStream(this.id),
      // biome-ignore lint: lint/style/noNonNullAssertion
      {
        facilityId: this.facilityId!,
        locationId: this.locationid!,
        motionAlarmId: this.id,
        ownerId: this.ownerId!,
      },
      this.deps,
    );

    this.record(event);
  }

  resolve(requesterId: Auth.VO.UserIdType) {
    Facilities.Invariants.MotionAlarmBelongsToRequester.enforce({ ownerId: this.ownerId!, requesterId });
    Facilities.Invariants.MotionAlarmIsActionable.enforce({ status: this.status });

    const event = bg.event(
      Facilities.Events.MotionAlarmResolvedEvent,
      MotionAlarm.getStream(this.id),
      // biome-ignore lint: lint/style/noNonNullAssertion
      {
        facilityId: this.facilityId!,
        locationId: this.locationid!,
        motionAlarmId: this.id,
        ownerId: this.ownerId!,
      },
      this.deps,
    );

    this.record(event);
  }

  dismiss(requesterId: Auth.VO.UserIdType) {
    Facilities.Invariants.MotionAlarmBelongsToRequester.enforce({ ownerId: this.ownerId!, requesterId });
    Facilities.Invariants.MotionAlarmIsActionable.enforce({ status: this.status });

    const event = bg.event(
      Facilities.Events.MotionAlarmDismissedEvent,
      MotionAlarm.getStream(this.id),
      // biome-ignore lint: lint/style/noNonNullAssertion
      {
        facilityId: this.facilityId!,
        locationId: this.locationid!,
        motionAlarmId: this.id,
        ownerId: this.ownerId!,
      },
      this.deps,
    );

    this.record(event);
  }

  pullEvents(): ReadonlyArray<MotionAlarmEventType> {
    const events = [...this.pending];

    this.pending.length = 0;

    return events;
  }

  private record(event: MotionAlarmEventType): void {
    this.apply(event);
    this.pending.push(event);
  }

  private apply(event: MotionAlarmEventType): void {
    switch (event.name) {
      case Facilities.Events.MOTION_ALARM_RAISED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = Facilities.VO.MotionAlarmStatusEnum.raised;
        this.facilityId = event.payload.facilityId;
        this.locationid = event.payload.locationId;
        this.ownerId = event.payload.ownerId;
        this.triggers = event.payload.triggers;
        this.motionAlarmEscalationThreshold = tools.Duration.Ms(event.payload.motionAlarmEscalationThreshold);
        this.raisedAt = event.payload.raisedAt;
        this.detector = event.payload.detector;
        break;
      }

      case Facilities.Events.MOTION_ALARM_ESCALATED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = Facilities.VO.MotionAlarmStatusEnum.escalated;
        break;
      }

      case Facilities.Events.MOTION_ALARM_RESOLVED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = Facilities.VO.MotionAlarmStatusEnum.resolved;
        break;
      }

      case Facilities.Events.MOTION_ALARM_DISMISSED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = Facilities.VO.MotionAlarmStatusEnum.dismissed;
        break;
      }
    }
  }

  static getStream(id: Facilities.VO.MotionAlarmIdType) {
    return `motion_alarm_${id}`;
  }
}
