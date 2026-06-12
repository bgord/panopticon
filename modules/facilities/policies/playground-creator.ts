import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import type * as Facilities from "+facilities";
import { FacilityCreateCommand } from "../commands/FACILITY_CREATE_COMMAND";
import { FacilityId } from "../value-objects/facility-id";
import { FacilityName } from "../value-objects/facility-name";

type AcceptedEvent = Auth.Events.AccountCreatedEventType;
type AcceptedCommand = Facilities.Commands.FacilityCreateCommandType;

type Config = { playgroundFacilityName: Facilities.VO.FacilityNameType };
type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  CommandBus: bg.CommandBusPort<AcceptedCommand>;
  EventHandler: bg.EventHandlerStrategy;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
};

export class PlaygroundCreator {
  // Stryker disable all
  constructor(
    private readonly config: Config,
    private readonly deps: Dependencies,
  ) {
    deps.EventBus.on(
      Auth.Events.ACCOUNT_CREATED_EVENT,
      deps.EventHandler.handle(this.onAccountCreatedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onAccountCreatedEvent(event: Auth.Events.AccountCreatedEventType) {
    const command = bg.command(
      FacilityCreateCommand,
      {
        payload: {
          facilityId: v.parse(FacilityId, this.deps.IdProvider.generate()),
          facilityName: v.parse(FacilityName, this.config.playgroundFacilityName),
          creatorId: event.payload.userId,
        },
      },
      this.deps,
    );

    await this.deps.CommandBus.emit(command);
  }
}
