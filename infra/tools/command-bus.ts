import * as bg from "@bgord/bun";
import type * as FacilitiesCommands from "+facilities/commands";
import type * as PreferencesCommands from "+preferences/commands";

type Dependencies = { Logger: bg.LoggerPort; Clock: bg.ClockPort };

type AcceptedCommand =
  | FacilitiesCommands.FacilityCreateCommandType
  | FacilitiesCommands.FacilityDeleteCommandType
  | FacilitiesCommands.LocationRegisterCommandType
  | FacilitiesCommands.LocationDeleteCommandType
  | FacilitiesCommands.LocationFrameCaptureIntervalChangeCommandType
  | FacilitiesCommands.LocationFrameCaptureCommandType
  | FacilitiesCommands.LocationArmCommandType
  | FacilitiesCommands.LocationDisarmCommandType
  | FacilitiesCommands.LocationFrameRetentionDurationChangeCommandType
  | FacilitiesCommands.MotionAlarmRaiseCommandType
  | FacilitiesCommands.MotionAlarmEscalateCommandType
  | FacilitiesCommands.MotionAlarmResolveCommandType
  | FacilitiesCommands.MotionAlarmDismissCommandType
  | FacilitiesCommands.LocationAlarmSettingsCreateCommandType
  | FacilitiesCommands.LocationAlarmSettingsSimilarityThresholdChangeCommandType
  | bg.Preferences.Commands.SetUserLanguageCommandType
  | PreferencesCommands.UpdateProfileAvatarCommandType
  | PreferencesCommands.RemoveProfileAvatarCommandType;

export function createCommandBus(deps: Dependencies): bg.CommandBusPort<AcceptedCommand> {
  const emittery = new bg.CommandBusEmitteryAdapter<AcceptedCommand>();
  const inner = new bg.CommandBusStrictAdapter<AcceptedCommand>({ inner: emittery });

  return new bg.CommandBusWithLoggerAdapter<AcceptedCommand>({ inner, ...deps });
}
