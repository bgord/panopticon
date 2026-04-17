import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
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
    const location = await deps.LocationRepo.load(command.payload.locationId);
    const temporary = tools.FilePathAbsolute.fromString(command.payload.absoluteFilePath);

    try {
      command.revision.validate(location.revision.value);

      Facilities.Invariants.LocationFrameCaptureAuthorization.enforce({
        requestedIngestionKeyHash: command.payload.ingestionKeyHash,
        ingestionKeyHash: location.ingestionKeyHash,
      });
      Facilities.Invariants.LocationIsArmed.enforce({ status: location.status });
      Facilities.Invariants.LocationFrameCaptureIntervalElapsed.enforce({
        tolerance: Facilities.Aggregates.Location.FRAME_CAPTURE_INTERVAL_TOLERANCE,
        timestamp: command.payload.timestamp,
        lastFrameCapturedAt: location.lastFrameCapturedAt,
        // biome-ignore lint: lint/style/noNonNullAssertion
        frameCaptureIntervalMinutes: location.frameCaptureInterval!,
      });
    } catch (error) {
      await deps.TemporaryFile.cleanup(temporary.getFilename());
      throw error;
    }

    const info = await deps.ImageInfo.inspect(temporary);

    if (!Facilities.Invariants.FrameConstraints.passes(info)) {
      await deps.TemporaryFile.cleanup(temporary.getFilename());
      throw new Facilities.Invariants.FrameConstraints.error();
    }

    const final = await deps.ImageProcessor.process({
      strategy: "in_place",
      input: temporary,
      to: v.parse(tools.Extension, "webp"),
      maxSide: Facilities.VO.FrameSide,
    });

    const key = Facilities.VO.FrameKeyFactory.stable(
      // biome-ignore lint: lint/style/noNonNullAssertion
      location.creatorId!,
      command.payload.facilityId,
      command.payload.locationId,
      command.payload.timestamp,
    );
    const object = await deps.RemoteFileStorage.putFromPath({ key, path: final });
    await deps.TemporaryFile.cleanup(final.getFilename());

    try {
      location.captureFrame(
        command.payload.ingestionKeyHash,
        command.payload.timestamp,
        key,
        object.etag.get(),
      );

      await deps.LocationRepo.save(location);
    } catch (error) {
      await deps.RemoteFileStorage.delete(key);
      throw error;
    }
  };
