import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Facilities from "+facilities";
import { LocationAlarmSettingsCreateCommand } from "../commands/LOCATION_ALARM_SETTINGS_CREATE_COMMAND";
import { LOCATION_REGISTERED_EVENT } from "../events/LOCATION_REGISTERED_EVENT";
import { LocationAlarmSettingsId } from "../value-objects/location-alarm-settings-id";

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
      LOCATION_REGISTERED_EVENT,
      deps.EventHandler.handle(this.onLocationRegisteredEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onLocationRegisteredEvent(event: Facilities.Events.LocationRegisteredEventType) {
    const command = bg.command(
      LocationAlarmSettingsCreateCommand,
      {
        payload: {
          locationAlarmSettingsId: v.parse(LocationAlarmSettingsId, this.deps.IdProvider.generate()),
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
