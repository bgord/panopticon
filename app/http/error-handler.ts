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
});

const http = new bg.ErrorClassifierHttpExceptionHonoStrategy({
  known: [
    bg.ShieldAuthStrategyError.Rejected,
    bg.ShieldBasicAuthStrategyError.Rejected,
    bg.ShieldCsrfStrategyError.Rejected,
    bg.ShieldRateLimitStrategyError.Rejected,
    bg.ShieldTimeoutStrategyError.Rejected,
    bg.FileUploaderError.MissingFile,
    bg.FileUploaderError.EmptyFile,
    bg.FileUploaderError.InvalidMime,
    bg.FileUploaderError.SizeLimit,
  ],
});

const validation = new bg.ErrorClassifierValidationStrategy({
  validationErrors: [
    bg.HashValueError.InvalidHex,
    bg.HashValueError.Type,
    bg.History.VO.HistorySubjectError.TooLong,
    bg.UUIDError.Type,
    tools.LanguageError.Type,
    tools.MimeValueError.Invalid,
    tools.MimeValueError.Type,
    tools.ObjectKeyError.Type,
    tools.TimestampValueError.Invalid,
    tools.TimestampValueError.Type,
    Facilities.VO.FacilityNameError.Invalid,
    Facilities.VO.FacilityNameError.Type,
    Facilities.VO.FrameCaptureIntervalMinutesErrors.MinMax,
    Facilities.VO.FrameRetentionDurationDaysErrors.MinMax,
    Facilities.VO.LocationNameError.Invalid,
    Facilities.VO.LocationNameError.Type,
    Facilities.VO.MotionDetectionSimilarityErrors.MinMax,
  ],
});

const invariants = new bg.ErrorClassifierInvariantStrategy({
  invariants: Object.values({
    ...bg.Preferences.Invariants,
    ...Facilities.Invariants,
    ...Preferences.Invariants,
  }),
});

const unknown = new bg.ErrorClassifierUnknownStrategy();

export class ErrorHandler {
  static handle: (deps: Dependencies) => hono.ErrorHandler = (deps) =>
    new bg.ErrorHonoHandler({
      classifiers: [
        messages,
        http,
        new bg.ErrorClassifierWithLoggerStrategy({ operation: "validation" }, { inner: validation, ...deps }),
        new bg.ErrorClassifierWithLoggerStrategy(
          { operation: "domain_error" },
          { inner: invariants, ...deps },
        ),
      ],
      fallback: new bg.ErrorClassifierWithLoggerStrategy(
        { operation: "unknown_error" },
        { inner: unknown, ...deps },
      ),
    }).handle();
}
