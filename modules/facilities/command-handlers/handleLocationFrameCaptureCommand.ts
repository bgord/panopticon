import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import { Location } from "../aggregates/location";
import type { LocationFrameCaptureCommandType } from "../commands/LOCATION_FRAME_CAPTURE_COMMAND";
import { FrameConstraints } from "../invariants/frame-constraints";
import { LocationFrameCaptureAuthorization } from "../invariants/location-frame-capture-authorization";
import { LocationFrameCaptureIntervalElapsed } from "../invariants/location-frame-capture-interval-elapsed";
import { LocationIsArmed } from "../invariants/location-is-armed";
import type { LocationRepositoryPort } from "../ports/location-repository";
import { FrameKeyFactory } from "../value-objects/frame-key";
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

      LocationFrameCaptureAuthorization.enforce({
        requestedIngestionKeyHash: command.payload.ingestionKeyHash,
        ingestionKeyHash: location.ingestionKeyHash,
      });
      LocationIsArmed.enforce({ status: location.status });
      LocationFrameCaptureIntervalElapsed.enforce({
        tolerance: Location.FRAME_CAPTURE_INTERVAL_TOLERANCE,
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

    const key = FrameKeyFactory.stable(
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
