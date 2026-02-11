import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as z from "zod/v4";
import type * as Auth from "+auth";
import * as Events from "+facilities/events";
import type * as VO from "+facilities/value-objects";

export type FacilityEvent = (typeof Facility)["events"][number];
type FacilityEventType = z.infer<FacilityEvent>;

type Dependencies = { IdProvider: bg.IdProviderPort; Clock: bg.ClockPort };

export class Facility {
  // Stryker disable all
  static readonly events = [Events.FacilityCreatedEvent];
  // Stryker restore all

  readonly id: VO.FacilityIdType;
  public revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  private creatorId?: Auth.VO.UserIdType;
  private name?: VO.FacilityNameType;

  private readonly pending: Array<FacilityEventType> = [];

  private constructor(
    id: VO.FacilityIdType,
    private readonly deps: Dependencies,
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

    const FacilityCreatedEvent = Events.FacilityCreatedEvent.parse({
      ...bg.createEventEnvelope(Facility.getStream(facilityId), deps),
      name: Events.FACILITY_CREATED_EVENT,
      payload: { facilityId, creatorId, facilityName },
    } satisfies Events.FacilityCreatedEventType);

    facility.record(FacilityCreatedEvent);

    return facility;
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
    }
  }

  static getStream(id: VO.FacilityIdType) {
    return `facility_${id}`;
  }
}
