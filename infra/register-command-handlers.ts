import * as bg from "@bgord/bun";
import { languages } from "+languages";
import * as FacilitiesCommandHandlers from "+facilities/command-handlers";
import * as FacilitiesCommands from "+facilities/commands";
import type { BootstrapType } from "+infra/bootstrap";
import * as PreferencesCommandHandlers from "+preferences/command-handlers";
import * as PreferencesCommands from "+preferences/commands";

export function registerCommandHandlers({ Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  Tools.CommandBus.on(
    FacilitiesCommands.FACILITY_CREATE_COMMAND,
    FacilitiesCommandHandlers.handleFacilityCreateCommand({
      ...deps,
      repo: Adapters.Facilities.FacilityRepository,
      GetFacilityCountPerUserQuery: Adapters.Facilities.GetFacilityCounterPerUserQuery,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.FACILITY_DELETE_COMMAND,
    FacilitiesCommandHandlers.handleFacilityDeleteCommand(Adapters.Facilities.FacilityRepository),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.LOCATION_REGISTER_COMMAND,
    FacilitiesCommandHandlers.handleLocationRegisterCommand({
      ...deps,
      FacilityRepo: Adapters.Facilities.FacilityRepository,
      LocationRepo: Adapters.Facilities.LocationRepository,
      GetLocationCountPerFacilityQuery: Adapters.Facilities.GetLocationCountPerFacilityQuery,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.LOCATION_DELETE_COMMAND,
    FacilitiesCommandHandlers.handleLocationDeleteCommand({
      FacilityRepo: Adapters.Facilities.FacilityRepository,
      LocationRepo: Adapters.Facilities.LocationRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND,
    FacilitiesCommandHandlers.handlehandleLocationFrameCaptureIntervalChangeCommand({
      FacilityRepo: Adapters.Facilities.FacilityRepository,
      LocationRepo: Adapters.Facilities.LocationRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.LOCATION_FRAME_CAPTURE_COMMAND,
    FacilitiesCommandHandlers.handleLocationFrameCaptureCommand({
      ...deps,
      LocationRepo: Adapters.Facilities.LocationRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.LOCATION_ARM_COMMAND,
    FacilitiesCommandHandlers.handleLocationArmCommand({
      ...deps,
      FacilityRepo: Adapters.Facilities.FacilityRepository,
      LocationRepo: Adapters.Facilities.LocationRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.LOCATION_DISARM_COMMAND,
    FacilitiesCommandHandlers.handleLocationDisarmCommand({
      ...deps,
      FacilityRepo: Adapters.Facilities.FacilityRepository,
      LocationRepo: Adapters.Facilities.LocationRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND,
    FacilitiesCommandHandlers.handlehandleLocationFrameRetentionDurationChangeCommand({
      ...deps,
      FacilityRepo: Adapters.Facilities.FacilityRepository,
      LocationRepo: Adapters.Facilities.LocationRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.MOTION_ALARM_RAISE_COMMAND,
    FacilitiesCommandHandlers.handleMotionAlarmRaiseCommand({
      ...deps,
      LocationHasActiveMotionAlarmQuery: Adapters.Facilities.LocationHasActiveMotionAlarmQuery,
      repo: Adapters.Facilities.MotionAlarmRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.MOTION_ALARM_ESCALATE_COMMAND,
    FacilitiesCommandHandlers.handleMotionAlarmEscalateCommand({
      ...deps,
      repo: Adapters.Facilities.MotionAlarmRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.MOTION_ALARM_RESOLVE_COMMAND,
    FacilitiesCommandHandlers.handleMotionAlarmResolveCommand({
      ...deps,
      repo: Adapters.Facilities.MotionAlarmRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.MOTION_ALARM_DISMISS_COMMAND,
    FacilitiesCommandHandlers.handleMotionAlarmDismissCommand({
      ...deps,
      repo: Adapters.Facilities.MotionAlarmRepository,
    }),
  );

  Tools.CommandBus.on(
    FacilitiesCommands.LOCATION_ALARM_SETTINGS_CREATE_COMMAND,
    FacilitiesCommandHandlers.handleLocationAlarmSettingsCreateCommand({
      ...deps,
      repo: Adapters.Facilities.LocationAlarmSettingsRepository,
    }),
  );
  Tools.CommandBus.on(
    FacilitiesCommands.LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGE_COMMAND,
    FacilitiesCommandHandlers.handleLocationAlarmSettingsSimilarityThresholdChangeCommand({
      ...deps,
      repo: Adapters.Facilities.LocationAlarmSettingsRepository,
    }),
  );

  Tools.CommandBus.on(
    bg.Preferences.Commands.SET_USER_LANGUAGE_COMMAND,
    bg.Preferences.CommandHandlers.handleSetUserLanguageCommand(languages, {
      ...deps,
      UserLanguageQuery: Adapters.Preferences.UserLanguageQuery,
    }),
  );

  Tools.CommandBus.on(
    PreferencesCommands.UPDATE_PROFILE_AVATAR_COMMAND,
    PreferencesCommandHandlers.handleUpdateProfileAvatarCommand(deps),
  );

  Tools.CommandBus.on(
    PreferencesCommands.REMOVE_PROFILE_AVATAR_COMMAND,
    PreferencesCommandHandlers.handleRemoveProfileAvatarCommand(deps),
  );
}
