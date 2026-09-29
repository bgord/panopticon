import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as Facilities from "+facilities";
import * as Preferences from "+preferences";

type Dependencies = { Logger: bg.LoggerPort };

const messages = new bg.ErrorClassifierMessageMapStrategy({
  [bg.Preferences.CommandHandlers.HandleSetUserLanguageCommandError.Missing]: {
    message: "unsupported.language",
    status: 400,
  },
  [tools.RevisionError.Mismatch]: { message: "revision.mismatch", status: 412 },
  [tools.RevisionError.Missing]: { message: "revision.missing", status: 428 },
});

const http = new bg.ErrorClassifierHttpExceptionHonoStrategy([bg.HttpExceptionErrors]);

const validation = new bg.ErrorClassifierValidationStrategy([
  Facilities.VO.FacilityNameError,
  Facilities.VO.FrameCaptureIntervalMinutesErrors,
  Facilities.VO.FrameRetentionDurationDaysErrors,
  Facilities.VO.LocationNameError,
  Facilities.VO.MotionDetectionSimilarityErrors,
  bg.HashValueError,
  bg.History.VO.HistorySubjectError,
  bg.UUIDError,
  tools.ExtensionError,
  tools.LanguageError,
  tools.MimeValueError,
  tools.ObjectKeyError,
  tools.TimestampValueError,
]);

const invariants = new bg.ErrorClassifierInvariantStrategy([
  Facilities.Invariants,
  Preferences.Invariants,
  bg.Preferences.Invariants,
]);

export class ErrorHandler {
  static handle: (deps: Dependencies) => hono.ErrorHandler = (deps) =>
    new bg.ErrorHonoHandler(
      [
        messages,
        http,
        new bg.ErrorClassifierWithLoggerStrategy({ operation: "validation" }, { inner: validation, ...deps }),
        new bg.ErrorClassifierWithLoggerStrategy(
          { operation: "domain_error" },
          { inner: invariants, ...deps },
        ),
      ],
      deps,
    ).handle();
}
