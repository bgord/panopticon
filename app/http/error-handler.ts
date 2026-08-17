import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import { HTTPException } from "hono/http-exception";
import * as v from "valibot";
import * as Facilities from "+facilities";
import * as Preferences from "+preferences";

type Dependencies = { Logger: bg.LoggerPort };

const validationErrors = [
  Facilities.VO.FacilityNameError.Invalid,
  Facilities.VO.FacilityNameError.Type,
  Facilities.VO.FrameCaptureIntervalMinutesErrors.MinMax,
  Facilities.VO.FrameRetentionDurationDaysErrors.MinMax,
  Facilities.VO.LocationNameError.Invalid,
  Facilities.VO.LocationNameError.Type,
  Facilities.VO.MotionDetectionSimilarityErrors.MinMax,
  bg.HashValueError.InvalidHex,
  bg.HashValueError.Type,
  bg.History.VO.HistorySubjectError.TooLong,
  bg.UUIDError.Type,
  tools.ObjectKeyError.Type,
  tools.LanguageError.Type,
  tools.TimestampValueError.Invalid,
  tools.TimestampValueError.Type,
];

const invariants = Object.values({
  ...bg.Preferences.Invariants,
  ...Facilities.Invariants,
  ...Preferences.Invariants,
});

// Stryker disable all
export class ErrorHandler {
  static handle: (deps: Dependencies) => hono.ErrorHandler = (deps) => async (error, c) => {
    const url = c.req.url;
    const correlationId = c.get("requestId");

    if (error instanceof HTTPException) {
      if (error.message === "request_timeout_error") {
        return Response.json({ message: "request_timeout_error", _known: true }, { status: 408 });
      }

      if (error.message === bg.ShieldApiKeyStrategyError.Rejected) {
        return Response.json(
          { message: bg.ShieldApiKeyStrategyError.Rejected, _known: true },
          { status: 403 },
        );
      }

      if (error.message === bg.ShieldAuthStrategyError.Rejected) {
        return Response.json({ message: bg.ShieldAuthStrategyError.Rejected, _known: true }, { status: 403 });
      }

      if (error.message === bg.ShieldRateLimitStrategyError.Rejected) {
        return Response.json(
          { message: bg.ShieldRateLimitStrategyError.Rejected, _known: true },
          { status: 429 },
        );
      }

      return error.getResponse();
    }

    if (error.message === tools.MimeValueError.Invalid) {
      return Response.json({ message: "invalid.mime", _known: true }, { status: 400 });
    }

    if (error.message === tools.RevisionError.Mismatch) {
      return Response.json({ message: "revision.mismatch", _known: true }, { status: 412 });
    }

    if (error.message === bg.Preferences.CommandHandlers.HandleSetUserLanguageCommandError.Missing) {
      return Response.json({ message: "unsupported.language", _known: true }, { status: 400 });
    }

    if (error.message === tools.DateRangeError.Invalid) {
      return Response.json({ message: "invalid.date.range", _known: true }, { status: 400 });
    }

    if (error instanceof v.ValiError) {
      const validationError = error.issues.find((issue) => validationErrors.includes(issue.message));

      if (validationError) {
        deps.Logger.error({
          message: "Expected validation error",
          component: "http",
          operation: "validation",
          correlationId,
          metadata: { url, error: validationError },
          error,
        });

        return Response.json({ message: validationError.message, _known: true }, { status: 400 });
      }

      deps.Logger.error({
        message: "Invalid payload",
        component: "http",
        operation: "invalid_payload",
        correlationId,
        metadata: { url },
        error,
      });

      return Response.json({ message: "payload.invalid.error", _known: true }, { status: 400 });
    }

    const invariantError = bg.InvariantErrorHandler.detect(invariants, error);

    if (invariantError) {
      deps.Logger.error({
        message: "Domain error",
        component: "http",
        operation: invariantError.message,
        correlationId,
        error,
      });

      const [message, code] = bg.InvariantErrorHandler.respond(invariantError);

      return Response.json(message, { status: code });
    }

    deps.Logger.error({
      message: "Unknown error",
      component: "http",
      operation: "unknown_error",
      correlationId,
      error,
    });

    return Response.json({ message: "general.unknown" }, { status: 500 });
  };
}
// Stryker restore all
