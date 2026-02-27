import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";

// type AcceptedEvent = Preferences.Events.ProfileAvatarUpdatedEventType;

type Dependencies = {
  // EventStore: bg.EventStoreLike<AcceptedEvent>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  ImageInfo: bg.ImageInfoPort;
  ImageProcessor: bg.ImageProcessorPort;
  TemporaryFile: bg.TemporaryFilePort;
  RemoteFileStorage: bg.RemoteFileStoragePort;
  LocationRepo: Facilities.Ports.LocationRepositoryPort;
};

export const handleLocationFrameCaptureCommand =
  (deps: Dependencies) => async (command: Facilities.Commands.LocationFrameCaptureCommandType) => {
    const temporary = tools.FilePathAbsolute.fromString(command.payload.absoluteFilePath);

    const info = await deps.ImageInfo.inspect(temporary);

    if (!Facilities.Invariants.FrameConstraints.passes(info)) {
      await deps.TemporaryFile.cleanup(temporary.getFilename());
      throw new Facilities.Invariants.FrameConstraints.error();
    }

    const location = await deps.LocationRepo.load(command.payload.locationId);

    if (!location.authorize(command.payload.ingestionKeyHash)) {
      await deps.TemporaryFile.cleanup(temporary.getFilename());
      throw new Facilities.Invariants.LocationFrameCaptureAuthorization.error();
    }

    const final = await deps.ImageProcessor.process({
      strategy: "in_place",
      input: temporary,
      to: tools.Extension.parse("webp"),
      maxSide: Facilities.VO.FrameSide,
    });

    const key = Facilities.VO.FrameKeyFactory.stable(
      location.creatorId!,
      command.payload.facilityId,
      command.payload.locationId,
      command.payload.timestamp,
    );
    const object = await deps.RemoteFileStorage.putFromPath({ key, path: final });

    // const event = Preferences.Events.ProfileAvatarUpdatedEvent.parse({
    //   ...bg.createEventEnvelope(`preferences_${command.payload.userId}`, deps),
    //   name: Preferences.Events.PROFILE_AVATAR_UPDATED_EVENT,
    //   payload: { userId: command.payload.userId, key, etag: object.etag.get() },
    // } satisfies Preferences.Events.ProfileAvatarUpdatedEventType);

    // await deps.EventStore.save([event]);
  };
