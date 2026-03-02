import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { Hono } from "hono";
import { HTTP } from "+app";
import * as Facilities from "+facilities";
import type * as infra from "+infra";
import * as Preferences from "+preferences";
import type { BootstrapType } from "+infra/bootstrap";
import { SupportedLanguages } from "./modules/supported-languages";

export function createServer({ Env, Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  const HashContent = new bg.HashContentSha256Strategy();
  const CacheRepository = new bg.CacheRepositoryNodeCacheAdapter({ type: "infinite" });
  const CacheResolver = new bg.CacheResolverSimpleStrategy({ CacheRepository });

  const origin = ["http://localhost:3000", "https://panopticon.bgord.dev"];

  const server = new Hono<infra.Config>()
    .basePath("/api")
    .use(
      ...bg.Setup.essentials(
        {
          csrf: { origin },
          cors: { origin },
          httpLogger: { skip: ["/api/translations", "/api/profile-avatar/get", "/api/auth/get-session"] },
          BODY_LIMIT_MAX_SIZE: tools.Size.fromMB(12),
        },
        { ...Adapters.System, ...Tools, HashContent, CacheResolver },
      ),
    )
    .use(Tools.ShieldSecurity.verify);

  // Healthcheck =================
  server.get(
    "/healthcheck",
    Tools.ShieldRateLimit.verify,
    Tools.ShieldTimeout.verify,
    Tools.ShieldBasicAuth.verify,
    ...bg.Healthcheck.build(
      { Env: Env.type, prerequisites: Tools.Prerequisites },
      { ...Adapters.System, ...Tools, LoggerStatsProvider: Adapters.System.Logger },
    ),
  );

  server.get("/ping", ...bg.Ping.build());
  // =============================

  //Translations =================
  server.get(
    "/translations",
    Tools.CacheResponse.handle,
    ...bg.Translations.build(SupportedLanguages, Adapters.System),
  );
  // =============================

  // Facilities
  const facilities = new Hono<infra.Config>();

  facilities.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  facilities.post("/create", Tools.ShieldCaptcha.verify, HTTP.Facilities.FacilityCreate(deps));
  facilities.delete("/:facilityId/delete", Tools.ShieldCaptcha.verify, HTTP.Facilities.FacilityDelete(deps));
  facilities.post(
    "/:facilityId/locations/register",
    Tools.ShieldCaptcha.verify,
    HTTP.Facilities.LocationRegister({ ...deps, HashContent }),
  );
  facilities.delete(
    "/:facilityId/locations/:locationId/delete",
    Tools.ShieldCaptcha.verify,
    HTTP.Facilities.LocationDelete(deps),
  );
  facilities.patch(
    "/:facilityId/locations/:locationId/frame-capture-interval-change",
    Tools.ShieldCaptcha.verify,
    HTTP.Facilities.LocationFrameCaptureIntervalChange(deps),
  );
  facilities.patch(
    "/:facilityId/locations/:locationId/frame-retention-duration-change",
    Tools.ShieldCaptcha.verify,
    HTTP.Facilities.LocationFrameRetentionDurationChange(deps),
  );
  facilities.post(
    "/:facilityId/locations/:locationId/arm",
    Tools.ShieldCaptcha.verify,
    HTTP.Facilities.LocationArm(deps),
  );
  facilities.post(
    "/:facilityId/locations/:locationId/disarm",
    Tools.ShieldCaptcha.verify,
    HTTP.Facilities.LocationDisarm(deps),
  );

  server.route("/facilities", facilities);

  server.post(
    "/ingest/facilities/:facilityId/locations/:locationId/frame-capture",
    Tools.ShieldCaptcha.verify,
    ...bg.FileUploader.validate({
      MimeRegistry: Facilities.VO.FrameMimeRegistry,
      maxFilesSize: Facilities.VO.FrameMaxSize,
    }),
    HTTP.Facilities.LocationFrameCapture({ ...deps, HashContent }),
  );

  //Preferences =================
  server.post(
    "/preferences/user-language/update",
    Tools.Auth.ShieldAuth.attach,
    Tools.ShieldCaptcha.verify,
    Tools.Auth.ShieldAuth.verify,
    HTTP.Preferences.UpdateUserLanguage(deps),
  );
  server.post(
    "/preferences/profile-avatar/update",
    Tools.Auth.ShieldAuth.attach,
    Tools.ShieldCaptcha.verify,
    Tools.Auth.ShieldAuth.verify,
    ...bg.FileUploader.validate({
      MimeRegistry: Preferences.VO.ProfileAvatarMimeRegistry,
      maxFilesSize: Preferences.VO.ProfileAvatarMaxSize,
    }),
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
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    Tools.ShieldCaptcha.verify,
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
