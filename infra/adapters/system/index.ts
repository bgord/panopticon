import type { EnvironmentResultType } from "+infra/env";
import { createAtomicFileWriter } from "./atomic-file-writer.adapter";
import { createCertificateInspector } from "./certificate-inspector.adapter";
import { createClock } from "./clock.adapter";
import { createDiskSpaceChecker } from "./disk-space-checker.adapter";
import { createFileCleaner } from "./file-cleaner.adapter";
import { createFileInspection } from "./file-inspection.adapter";
import { FileReaderJson } from "./file-reader-json.adapter";
import { createFileRenamer } from "./file-renamer.adapter";
import { FileWriter } from "./file-writer.adapter";
import { createHashFile } from "./hash-file.adapter";
import { IdProvider } from "./id-provider.adapter";
import { createImageInfo } from "./image-info.adapter";
import { createImageProcessor } from "./image-processor.adapter";
import { createLogger } from "./logger.adapter";
import { createMailer } from "./mailer.adapter";
import { NonceProvider } from "./nonce-provider.adapter";
import { createRemoteFileStorage } from "./remote-file-storage.adapter";
import { createSecureKeyGenerator } from "./secure-key-generator";
import { createSleeper } from "./sleeper.adapter";
import { createTemporaryFile } from "./temporary-file.adapter";
import { createTimekeeper } from "./timekeeper.adapter";
import { createTimeoutRunner } from "./timeout-runner.adapter";

export async function createSystemAdapters(Env: EnvironmentResultType) {
  const Clock = createClock(Env);
  const Logger = createLogger(Env, { Clock });
  const FileCleaner = createFileCleaner(Env);
  const FileRenamer = createFileRenamer(Env);
  const AtomicFileWriter = createAtomicFileWriter({ FileCleaner, FileRenamer, FileWriter, NonceProvider });
  const Sleeper = createSleeper(Env);
  const TimeoutRunner = createTimeoutRunner(Env);
  const Mailer = await createMailer(Env, { Logger, Clock, Sleeper, TimeoutRunner });
  const Timekeeper = createTimekeeper(Env, { Clock });
  const FileInspection = createFileInspection(Env);
  const HashFile = createHashFile({ FileInspection });

  return {
    CertificateInspector: createCertificateInspector(Env, { Clock }),
    Clock,
    DiskSpaceChecker: createDiskSpaceChecker(Env),
    IdProvider,
    NonceProvider,
    Mailer,
    FileReaderJson,
    Logger,
    Timekeeper,
    FileCleaner,
    FileRenamer,
    TemporaryFile: createTemporaryFile(Env, { AtomicFileWriter, FileCleaner }),
    ImageInfo: createImageInfo({ FileInspection }),
    HashFile,
    ImageProcessor: createImageProcessor(Env, {
      AtomicFileWriter,
      FileCleaner,
      FileReaderJson,
    }),
    Sleeper,
    TimeoutRunner,
    SecureKeyGenerator: createSecureKeyGenerator(Env),
    RemoteFileStorage: createRemoteFileStorage(Env, {
      AtomicFileWriter,
      HashFile,
      FileCleaner,
      FileInspection,
      Logger,
      Clock,
    }),
    FileInspection,
  };
}
