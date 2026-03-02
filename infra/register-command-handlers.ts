import * as bg from "@bgord/bun";
import { SUPPORTED_LANGUAGES } from "+languages";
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
      GetFacilityCountPerUser: Adapters.Facilities.GetFacilityCounterPerUserQuery,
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
      GetLocationCountPerFacility: Adapters.Facilities.GetLocationCountPerFacilityQuery,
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
    bg.Preferences.Commands.SET_USER_LANGUAGE_COMMAND,
    bg.Preferences.CommandHandlers.handleSetUserLanguageCommand(
      new bg.Preferences.VO.SupportedLanguagesSet(SUPPORTED_LANGUAGES),
      { ...deps, UserLanguageQuery: Adapters.Preferences.UserLanguageQuery },
    ),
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
