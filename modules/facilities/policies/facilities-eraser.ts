import * as bg from "@bgord/bun";
import * as Auth from "+auth";
import type * as Facilities from "+facilities";
import { FacilityDeleteCommand } from "../commands/FACILITY_DELETE_COMMAND";

type AcceptedEvent = Auth.Events.AccountDeletedEventType;
type AcceptedCommand = Facilities.Commands.FacilityDeleteCommandType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  CommandBus: bg.CommandBusPort<AcceptedCommand>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  ListFacilitiesForUserQuery: Facilities.Queries.ListFacilitiesForUser;
  repo: Facilities.Ports.FacilityRepositoryPort;
};

export class FacilitiesEraser {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Auth.Events.ACCOUNT_DELETED_EVENT,
      deps.EventHandler.handle(this.onAccountDeletedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    const facilities = await this.deps.ListFacilitiesForUserQuery.execute(event.payload.userId);

    for (const { id } of facilities) {
      const facility = await this.deps.repo.load(id);

      const command = bg.command(
        FacilityDeleteCommand,
        {
          revision: facility.revision,
          payload: { facilityId: facility.id, requesterId: event.payload.userId },
        },
        this.deps,
      );

      await this.deps.CommandBus.emit(command);
    }
  }
}
