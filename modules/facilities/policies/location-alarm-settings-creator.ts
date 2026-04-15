import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type AcceptedEvent = Facilities.Events.LocationRegisteredEventType;
type AcceptedCommand = Facilities.Commands.LocationAlarmSettingsCreateCommandType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  CommandBus: bg.CommandBusPort<AcceptedCommand>;
  EventHandler: bg.EventHandlerStrategy;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
};

export class LocationAlarmSettingsCreator {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Facilities.Events.LOCATION_REGISTERED_EVENT,
      deps.EventHandler.handle(this.onLocationRegisteredEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationRegisteredEvent(event: Facilities.Events.LocationRegisteredEventType) {
    const command = bg.command(
      Facilities.Commands.LocationAlarmSettingsCreateCommand,
      {
        payload: {
          locationAlarmSettingsId: v.parse(
            Facilities.VO.LocationAlarmSettingsId,
            this.deps.IdProvider.generate(),
          ),
          facilityId: event.payload.facilityId,
          locationId: event.payload.locationId,
          ownerId: event.payload.creatorId,
        },
      },
      this.deps,
    );

    await this.deps.CommandBus.emit(command);
  }
}
