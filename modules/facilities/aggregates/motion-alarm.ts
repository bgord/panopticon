import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Events from "+facilities/events";
import * as Invariants from "+facilities/invariants";
import * as VO from "+facilities/value-objects";

export type MotionAlarmEventType =
  | Events.MotionAlarmRaisedEventV2Type
  | Events.MotionAlarmEscalatedEventType
  | Events.MotionAlarmResolvedEventType
  | Events.MotionAlarmDismissedEventType;

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
};

export class MotionAlarm {
  // Stryker disable all
  static readonly registry = new bg.EventValidatorRegistryAdapter<MotionAlarmEventType>({
    [Events.MOTION_ALARM_RAISED_EVENT]: Events.MotionAlarmRaisedEventV2,
    [Events.MOTION_ALARM_ESCALATED_EVENT]: Events.MotionAlarmEscalatedEvent,
    [Events.MOTION_ALARM_RESOLVED_EVENT]: Events.MotionAlarmResolvedEvent,
    [Events.MOTION_ALARM_DISMISSED_EVENT]: Events.MotionAlarmDismissedEvent,
  });
  // Stryker restore all

  readonly id: VO.MotionAlarmIdType;
  public revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  status: VO.MotionAlarmStatusEnum = VO.MotionAlarmStatusEnum.draft;
  facilityId?: VO.FacilityIdType;
  locationId?: VO.LocationIdType;
  ownerId?: Auth.VO.UserIdType;
  triggers?: [tools.ObjectKeyType, tools.ObjectKeyType];
  motionAlarmEscalationThreshold?: tools.Duration;
  raisedAt?: tools.TimestampValueType;
  detector?: VO.MotionDetectorNameType;

  private readonly pending: Array<MotionAlarmEventType> = [];

  private constructor(
    id: VO.MotionAlarmIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(
    id: VO.MotionAlarmIdType,
    events: ReadonlyArray<MotionAlarmEventType>,
    deps: Dependencies,
  ): MotionAlarm {
    const motionAlarm = new MotionAlarm(id, deps);
    events.forEach((event) => motionAlarm.apply(event));

    return motionAlarm;
  }

  static raise(
    motionAlarmId: VO.MotionAlarmIdType,
    facilityId: VO.FacilityIdType,
    locationId: VO.LocationIdType,
    ownerId: Auth.VO.UserIdType,
    triggers: [tools.ObjectKeyType, tools.ObjectKeyType],
    similarity: VO.MotionDetectionSimilarityType,
    motionAlarmSimilarityThreshold: VO.MotionDetectionSimilarityType,
    motionAlarmEscalationThreshold: tools.DurationMsType,
    raisedAt: tools.TimestampValueType,
    detector: VO.MotionDetectorNameType,
    deps: Dependencies,
  ) {
    const motionAlarm = new MotionAlarm(motionAlarmId, deps);

    const event = bg.event(
      Events.MotionAlarmRaisedEventV2,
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
    Invariants.MotionAlarmBelongsToRequester.enforce({ ownerId: this.ownerId!, requesterId });
    Invariants.MotionAlarmCanBeEscalated.enforce({
      motionAlarmEscalationThreshold: this.motionAlarmEscalationThreshold!,
      status: this.status,
      raisedAt: this.raisedAt!,
      now: this.deps.Clock.now(),
    });

    const event = bg.event(
      Events.MotionAlarmEscalatedEvent,
      MotionAlarm.getStream(this.id),
      // biome-ignore lint: lint/style/noNonNullAssertion
      {
        facilityId: this.facilityId!,
        locationId: this.locationId!,
        motionAlarmId: this.id,
        ownerId: this.ownerId!,
      },
      this.deps,
    );

    this.record(event);
  }

  resolve(requesterId: Auth.VO.UserIdType) {
    Invariants.MotionAlarmBelongsToRequester.enforce({ ownerId: this.ownerId!, requesterId });
    Invariants.MotionAlarmIsActionable.enforce({ status: this.status });

    const event = bg.event(
      Events.MotionAlarmResolvedEvent,
      MotionAlarm.getStream(this.id),
      // biome-ignore lint: lint/style/noNonNullAssertion
      {
        facilityId: this.facilityId!,
        locationId: this.locationId!,
        motionAlarmId: this.id,
        ownerId: this.ownerId!,
      },
      this.deps,
    );

    this.record(event);
  }

  dismiss(requesterId: Auth.VO.UserIdType) {
    Invariants.MotionAlarmBelongsToRequester.enforce({ ownerId: this.ownerId!, requesterId });
    Invariants.MotionAlarmIsActionable.enforce({ status: this.status });

    const event = bg.event(
      Events.MotionAlarmDismissedEvent,
      MotionAlarm.getStream(this.id),
      // biome-ignore lint: lint/style/noNonNullAssertion
      {
        facilityId: this.facilityId!,
        locationId: this.locationId!,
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
      case Events.MOTION_ALARM_RAISED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = VO.MotionAlarmStatusEnum.raised;
        this.facilityId = event.payload.facilityId;
        this.locationId = event.payload.locationId;
        this.ownerId = event.payload.ownerId;
        this.triggers = event.payload.triggers;
        this.motionAlarmEscalationThreshold = tools.Duration.Ms(event.payload.motionAlarmEscalationThreshold);
        this.raisedAt = event.payload.raisedAt;
        this.detector = event.payload.detector;
        break;
      }

      case Events.MOTION_ALARM_ESCALATED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = VO.MotionAlarmStatusEnum.escalated;
        break;
      }

      case Events.MOTION_ALARM_RESOLVED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = VO.MotionAlarmStatusEnum.resolved;
        break;
      }

      case Events.MOTION_ALARM_DISMISSED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.status = VO.MotionAlarmStatusEnum.dismissed;
        break;
      }
    }
  }

  static getStream(id: VO.MotionAlarmIdType): bg.EventStreamType {
    return v.parse(bg.EventStream, `motion_alarm_${id}`);
  }
}
