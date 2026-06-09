import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { Hono } from "hono";
import { HTTP } from "+app";
import * as Facilities from "+facilities";
import type * as infra from "+infra";
import { languages } from "+languages";
import * as Preferences from "+preferences";
import type { BootstrapType } from "+infra/bootstrap";

export function createServer({ Env, Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  const WeakETagExtractor = new bg.WeakETagExtractorHonoMiddleware({
    strategy: new bg.WeakETagExtractorHeaderStrategy(),
  });
  const CacheRepository = new bg.CacheRepositoryNodeCacheAdapter({ type: "infinite" });
  const CacheResolver = new bg.CacheResolverSimpleStrategy({ CacheRepository });

  const origin = ["http://localhost:3000", "https://panopticon.bgord.space"];

  const server = new Hono<infra.Config>()
    .basePath("/api")
    .use(
      ...bg.SetupHono.essentials(
        {
          csrf: { origin },
          cors: { origin },
          httpLogger: {
            skip: [
              "/api/translations",
              "/api/profile-avatar/get",
              "/api/auth/get-session",
              "/api/digest",
              new URLPattern({ pathname: "/api/facilities/:facilityId/locations/:locationId/frames" }),
              new URLPattern({ pathname: "/api/facilities/:facilityId/locations/:locationId/motion-alarms" }),
            ],
          },
          I18n: { languages, strategies: [new bg.LanguageDetectorCookieStrategy("language")] },
        },
        { ...Adapters.System, ...Tools, CacheResolver },
      ),
      WeakETagExtractor.handle(),
    )
    .use(Tools.ShieldSecurity.handle());

  // Probes =================
  server.get("/liveness", ...new bg.LivenessHonoHandler().handle());
  server.get(
    "/readiness",
    Tools.ShieldTimeout.handle(),
    ...new bg.ReadinessHonoHandler({ prerequisites: Tools.Prerequisites.readiness }).handle(),
  );
  server.get(
    "/healthcheck",
    Tools.ShieldRateLimit.handle(),
    Tools.ShieldTimeout.handle(),
    Tools.ShieldBasicAuth.handle(),
    ...new bg.HealthcheckHonoHandler(
      { Env: Env.type, prerequisites: Tools.Prerequisites.healthcheck },
      { ...Adapters.System, ...Tools, LoggerStatsProvider: Adapters.System.Logger },
    ).handle(),
  );
  // =============================

  // SSE
  server.get(
    "/sse/:locationId",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    ...new bg.SseHonoHandler(
      { keepalive: tools.Duration.Seconds(5) },
      {
        resolver: new bg.SubjectRequestResolver([new bg.SubjectSegmentParamStrategy("locationId")], deps),
        registry: Tools.SseRegistry,
        HashContent: Tools.HashContent,
      },
    ).handle(),
  );

  //Translations =================
  server.get(
    "/translations",
    Tools.CacheResponse.handle(),
    ...new bg.TranslationsHonoHandler(languages, Adapters.System).handle(),
  );
  // =============================

  // Facilities
  const facilities = new Hono<infra.Config>();

  facilities.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  facilities.get(
    "/list",
    HTTP.Facilities.FacilityListForUser({
      ListFacilitiesForUserQuery: Adapters.Facilities.ListFacilitiesForUserQuery,
    }),
  );
  facilities.get(
    "/:facilityId/locations",
    HTTP.Facilities.FacilityLocationList({
      ListFacilityLocationsQuery: Adapters.Facilities.ListFacilityLocationsQuery,
    }),
  );
  facilities.post("/create", Tools.ShieldCaptcha.handle(), HTTP.Facilities.FacilityCreate(deps));
  facilities.get(
    "/:facilityId/locations/:locationId/frames",
    HTTP.Facilities.LocationListFrames({
      ListLocationFramesQuery: Adapters.Facilities.ListLocationFramesQuery,
    }),
  );
  facilities.delete(
    "/:facilityId/delete",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.FacilityDelete(deps),
  );
  facilities.post(
    "/:facilityId/locations/register",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.LocationRegister(deps),
  );
  facilities.delete(
    "/:facilityId/locations/:locationId/delete",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.LocationDelete(deps),
  );
  facilities.patch(
    "/:facilityId/locations/:locationId/frame-capture-interval-change",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.LocationFrameCaptureIntervalChange(deps),
  );
  facilities.patch(
    "/:facilityId/locations/:locationId/frame-retention-duration-change",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.LocationFrameRetentionDurationChange(deps),
  );
  facilities.post(
    "/:facilityId/locations/:locationId/arm",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.LocationArm(deps),
  );
  facilities.post(
    "/:facilityId/locations/:locationId/disarm",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.LocationDisarm(deps),
  );
  facilities.get(
    "/:facilityId/locations/:locationId/motion-alarms",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.LocationListMotionAlarms({
      ...deps,
      ListLocationMotionAlarmsQuery: Adapters.Facilities.ListLocationMotionAlarmsQuery,
    }),
  );
  facilities.patch(
    "/:facilityId/locations/:locationId/settings/:locationAlarmSettingsId/similarity-threshold",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.LocationAlarmSettingsSimilarityThresholdChange(deps),
  );
  facilities.post(
    "/motion-alarms/:motionAlarmId/resolve",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.MotionAlarmResolve(deps),
  );
  facilities.post(
    "/motion-alarms/:motionAlarmId/dismiss",
    Tools.ShieldCaptcha.handle(),
    HTTP.Facilities.MotionAlarmDismiss(deps),
  );

  server.route("/facilities", facilities);

  server.get(
    "/ingest/facilities/:facilityId/locations/:locationId/config",
    Tools.ShieldRateLimit.handle(),
    HTTP.Facilities.LocationConfigurationGet({
      ...deps,
      GetLocationConfigurationQuery: Adapters.Facilities.GetLocationConfigurationQuery,
    }),
  );
  server.post(
    "/ingest/facilities/:facilityId/locations/:locationId/frame-capture",
    Tools.ShieldCaptcha.handle(),
    Tools.ShieldRateLimit.handle(),
    new bg.FileUploaderHonoMiddleware({
      field: "file",
      MimeRegistry: Facilities.VO.FrameMimeRegistry,
      maxSize: Facilities.VO.FrameMaxSize,
    }).handle(),
    HTTP.Facilities.LocationFrameCapture(deps),
  );
  server.get(
    "/digest",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    HTTP.Facilities.LocationFrameGet(deps),
  );
  server.get(
    "/digest/facilities/:facilityId/locations/:locationId/video",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    Tools.ShieldRateLimit.handle(),
    HTTP.Facilities.LocationFramesVideo({
      ...deps,
      ListFacilityLocationsQuery: Adapters.Facilities.ListFacilityLocationsQuery,
    }),
  );

  //Preferences =================
  server.post(
    "/preferences/user-language/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    HTTP.Preferences.UpdateUserLanguage(deps),
  );
  server.post(
    "/preferences/profile-avatar/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    new bg.FileUploaderHonoMiddleware({
      field: "file",
      MimeRegistry: Preferences.VO.ProfileAvatarMimeRegistry,
      maxSize: Preferences.VO.ProfileAvatarMaxSize,
    }).handle(),
    HTTP.Preferences.UpdateProfileAvatar(deps),
  );
  server.get(
    "/profile-avatar/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    HTTP.Preferences.GetProfileAvatar(Adapters.System),
  );
  server.delete(
    "/preferences/profile-avatar",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    HTTP.Preferences.RemoveProfileAvatar(deps),
  );
  // =============================

  // History =====================
  server.get(
    "/history/:subject/list",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    HTTP.History.HistoryList({ ...Adapters.System, HistoryReader: Adapters.History.HistoryReader }),
  );
  // =============================

  // Auth ========================
  server.on(["POST", "GET"], "/auth/*", async (c) => {
    const response = await Tools.Auth.config.handler(c.req.raw);

    if (
      c.req.method === "POST" &&
      c.req.path === "/api/auth/sign-out" &&
      [200, 302].includes(response.status)
    ) {
      return c.redirect("/public/login.html");
    }

    return response;
  });
  // =============================

  server.onError(HTTP.ErrorHandler.handle(Adapters.System));

  return server;
}
