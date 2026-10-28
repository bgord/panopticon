import * as bg from "@bgord/bun";
import type * as Queries from "+facilities/queries";
import type * as VO from "+facilities/value-objects";
import { LocationCanBeArmed } from "../invariants/location-can-be-armed";
import { LocationCanBeDisarmed } from "../invariants/location-can-be-disarmed";

type LocationActionsFacts = { status: VO.LocationStatusEnum };

export class LocationActions {
  constructor(private readonly facts: LocationActionsFacts) {}

  calculate(): Queries.ListLocationFramesLocation["actions"] {
    return {
      arm: bg.ActionState.of(LocationCanBeArmed.passes({ status: this.facts.status })),
      disarm: bg.ActionState.of(LocationCanBeDisarmed.passes({ status: this.facts.status })),
    };
  }
}
