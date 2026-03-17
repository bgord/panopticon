import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Events from "+facilities/events";
import * as Invariants from "+facilities/invariants";
import type * as VO from "+facilities/value-objects";

export type FacilityEventType = Events.FacilityCreatedEventType | Events.FacilityDeletedEventType;

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort };

export class Facility {
  static readonly registry = new bg.EventValidatorRegistryAdapter<FacilityEventType>({
    [Events.FACILITY_CREATED_EVENT]: Events.FacilityCreatedEvent,
    [Events.FACILITY_DELETED_EVENT]: Events.FacilityDeletedEvent,
  });

  readonly id: VO.FacilityIdType;
  public revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  creatorId?: Auth.VO.UserIdType;
  name?: VO.FacilityNameType;

  private readonly pending: Array<FacilityEventType> = [];

  private constructor(
    id: VO.FacilityIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(
    id: VO.FacilityIdType,
    events: ReadonlyArray<FacilityEventType>,
    deps: Dependencies,
  ): Facility {
    const entry = new Facility(id, deps);

    events.forEach((event) => entry.apply(event));

    return entry;
  }

  static create(
    facilityId: VO.FacilityIdType,
    facilityName: VO.FacilityNameType,
    creatorId: Auth.VO.UserIdType,
    deps: Dependencies,
  ) {
    const facility = new Facility(facilityId, deps);

    const FacilityCreatedEvent = v.parse(Events.FacilityCreatedEvent, {
      ...bg.createEventEnvelope(Facility.getStream(facilityId), deps),
      name: Events.FACILITY_CREATED_EVENT,
      payload: { facilityId, creatorId, facilityName },
    } satisfies Events.FacilityCreatedEventType);

    facility.record(FacilityCreatedEvent);

    return facility;
  }

  delete(requesterId: Auth.VO.UserIdType) {
    this.ensureOwnedBy(requesterId);

    const event = v.parse(Events.FacilityDeletedEvent, {
      ...bg.createEventEnvelope(Facility.getStream(this.id), this.deps),
      name: Events.FACILITY_DELETED_EVENT,
      payload: { facilityId: this.id, requesterId },
    } satisfies Events.FacilityDeletedEventType);

    this.record(event);
  }

  ensureOwnedBy(requesterId: Auth.VO.UserIdType) {
    Invariants.FacilityIsOwnedByRequester.enforce({ creatorId: this.creatorId, requesterId });
  }

  pullEvents(): ReadonlyArray<FacilityEventType> {
    const events = [...this.pending];

    this.pending.length = 0;

    return events;
  }

  private record(event: FacilityEventType): void {
    this.apply(event);
    this.pending.push(event);
  }

  private apply(event: FacilityEventType): void {
    switch (event.name) {
      case Events.FACILITY_CREATED_EVENT: {
        this.creatorId = event.payload.creatorId;
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.name = event.payload.facilityName;
        break;
      }

      case Events.FACILITY_DELETED_EVENT: {
        this.revision = new tools.Revision(event.revision ?? this.revision.next().value);
        this.name = undefined;

        break;
      }
    }
  }

  static getStream(id: VO.FacilityIdType) {
    return `facility_${id}`;
  }
}
