import * as bg from "@bgord/bun";
import type * as Preferences from "+preferences";
import { ProfileAvatarRemovedEvent } from "../events/PROFILE_AVATAR_REMOVED_EVENT";
import { ProfileAvatarKeyFactory } from "../value-objects/profile-avatar-key";

type Dependencies = {
  EventStore: bg.EventStorePort<Preferences.Events.ProfileAvatarRemovedEventType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  RemoteFileStorage: bg.RemoteFileStoragePort;
};

export const handleRemoveProfileAvatarCommand =
  (deps: Dependencies) => async (command: Preferences.Commands.RemoveProfileAvatarCommandType) => {
    const key = ProfileAvatarKeyFactory.stable(command.payload.userId);

    await deps.RemoteFileStorage.delete(key);

    const event = bg.event(
      ProfileAvatarRemovedEvent,
      `preferences_${command.payload.userId}`,
      { userId: command.payload.userId },
      deps,
    );

    await deps.EventStore.save([event]);
  };
