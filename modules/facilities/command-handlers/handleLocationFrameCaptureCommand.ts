import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type { LocationFrameCaptureCommandType } from "../commands/LOCATION_FRAME_CAPTURE_COMMAND";
import { FrameConstraints } from "../invariants/frame-constraints";
import type { LocationRepositoryPort } from "../ports/location-repository";
import { FrameSide } from "../value-objects/frame-side";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  ImageInfo: bg.ImageInfoPort;
  ImageProcessor: bg.ImageProcessorPort;
  TemporaryFile: bg.TemporaryFilePort;
  RemoteFileStorage: bg.RemoteFileStoragePort;
  LocationRepo: LocationRepositoryPort;
};

export const handleLocationFrameCaptureCommand =
  (deps: Dependencies) => async (command: LocationFrameCaptureCommandType) => {
    const location = await deps.LocationRepo.load(command.payload.locationId);
    const temporary = tools.FilePathAbsolute.fromString(command.payload.absoluteFilePath);

    try {
      command.revision.validate(location.revision.value);
      location.ensureCanCaptureFrame(command.payload.ingestionKeyHash, command.payload.timestamp);
    } catch (error) {
      await deps.TemporaryFile.cleanup(temporary.getFilename());
      throw error;
    }

    const info = await deps.ImageInfo.inspect(temporary);

    if (!FrameConstraints.passes(info)) {
      await deps.TemporaryFile.cleanup(temporary.getFilename());
      throw new FrameConstraints.error();
    }

    const final = await deps.ImageProcessor.process({
      strategy: "in_place",
      input: temporary,
      to: v.parse(tools.Extension, "webp"),
      maxSide: FrameSide,
    });

    const key = location.frameKey(command.payload.timestamp);
    const object = await deps.RemoteFileStorage.putFromPath({ key, path: final });
    await deps.TemporaryFile.cleanup(final.getFilename());

    try {
      const current = await deps.LocationRepo.load(command.payload.locationId);

      current.captureFrame(
        command.payload.ingestionKeyHash,
        command.payload.timestamp,
        key,
        object.etag.get(),
      );

      await deps.LocationRepo.save(current);
    } catch (error) {
      await deps.RemoteFileStorage.delete(key);
      throw error;
    }
  };
