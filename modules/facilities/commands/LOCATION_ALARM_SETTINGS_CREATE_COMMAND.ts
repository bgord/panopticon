import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { FacilityId } from "../value-objects/facility-id";
import { LocationAlarmSettingsId } from "../value-objects/location-alarm-settings-id";
import { LocationId } from "../value-objects/location-id";

// Stryker disable next-line StringLiteral
export const LOCATION_ALARM_SETTINGS_CREATE_COMMAND = "LOCATION_ALARM_SETTINGS_CREATE_COMMAND";

export const LocationAlarmSettingsCreateCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(LOCATION_ALARM_SETTINGS_CREATE_COMMAND),
  payload: v.object({
    locationAlarmSettingsId: LocationAlarmSettingsId,
    facilityId: FacilityId,
    locationId: LocationId,
    ownerId: Auth.VO.UserId,
  }),
});

export type LocationAlarmSettingsCreateCommandType = v.InferOutput<typeof LocationAlarmSettingsCreateCommand>;
