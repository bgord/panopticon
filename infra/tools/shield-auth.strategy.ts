import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth/minimal";
import { haveIBeenPwned } from "better-auth/plugins/haveibeenpwned";
import * as v from "valibot";
import * as Auth from "+auth";
import { db } from "+infra/db";
import type { EnvironmentResultType } from "+infra/env";

export type AuthVariables = {
  user: ReturnType<typeof betterAuth>["$Infer"]["Session"]["user"];
  session: ReturnType<typeof betterAuth>["$Infer"]["Session"]["session"];
};

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  Logger: bg.LoggerPort;
  EventStore: bg.EventStorePort<Auth.Events.AccountCreatedEventType | Auth.Events.AccountDeletedEventType>;
  JobDispatcher: bg.JobDispatcherPort<bg.System.Jobs.SendEmailJobType>;
};

export function createShieldAuth(Env: EnvironmentResultType, deps: Dependencies) {
  const production = Env.type === bg.NodeEnvironmentEnum.production;

  const config = betterAuth({
    secret: Env.BETTER_AUTH_SECRET,
    baseURL: Env.BETTER_AUTH_URL,
    database: drizzleAdapter(db, { provider: "sqlite", usePlural: true }),
    advanced: {
      database: { generateId: () => crypto.randomUUID() },
      useSecureCookies: production,
      ipAddress: { ipAddressHeaders: ["x-real-ip"] },
    },
    session: { expiresIn: tools.Duration.Days(30).seconds, updateAge: tools.Duration.Days(1).seconds },
    rateLimit: { enabled: true, window: tools.Duration.Minutes(5).seconds, max: 100 },
    user: {
      deleteUser: {
        enabled: true,
        async afterDelete(user) {
          const event = bg.event(
            Auth.Events.AccountDeletedEvent,
            `account_${user.id}`,
            { userId: v.parse(Auth.VO.UserId, user.id), timestamp: deps.Clock.now().ms },
            deps,
          );

          await deps.EventStore.save([event]);
        },
      },
    },
    emailAndPassword: {
      disableSignUp: tools.FeatureFlag.from(Env.SIGNUP_ENABLED).isDisabled(),
      autoSignIn: false,
      enabled: true,
      minPasswordLength: Auth.VO.Password.MinimumLength,
      maxPasswordLength: Auth.VO.Password.MaximumLength,
      requireEmailVerification: true,
      revokeSessionsOnPasswordReset: true,
      async sendResetPassword({ user, url }) {
        const message = new Auth.Services.PasswordResetNotificationComposer().compose(
          v.parse(tools.UrlWithoutSlash, url),
        );
        const email = bg.job(
          bg.System.Jobs.SendEmailJobSchema,
          { from: Env.EMAIL_FROM, to: v.parse(tools.Email, user.email), ...message },
          deps,
        );

        await deps.JobDispatcher.enqueue(email);
      },
    },
    emailVerification: {
      async sendVerificationEmail({ user, url }) {
        const message = new Auth.Services.EmailVerificationNotificationComposer(Env.BETTER_AUTH_URL).compose(
          v.parse(tools.UrlWithoutSlash, url),
        );
        const email = bg.job(
          bg.System.Jobs.SendEmailJobSchema,
          { from: Env.EMAIL_FROM, to: v.parse(tools.Email, user.email), ...message },
          deps,
        );

        await deps.JobDispatcher.enqueue(email);
      },
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: false,
      expiresIn: tools.Duration.Hours(1).seconds,
      async afterEmailVerification(user) {
        const event = bg.event(
          Auth.Events.AccountCreatedEvent,
          `account_${user.id}`,
          { userId: v.parse(Auth.VO.UserId, user.id), timestamp: deps.Clock.now().ms },
          deps,
        );

        await deps.EventStore.save([event]);
      },
    },
    autoSignIn: false,
    plugins: [
      // Env.type === bg.NodeEnvironmentEnum.production
      //   ? captcha({ provider: "hcaptcha", secretKey: Env.HCAPTCHA_SECRET_KEY })
      //   : undefined,
      production ? haveIBeenPwned() : undefined,
    ].filter((plugin) => plugin !== undefined),
    logger: new bg.BetterAuthLogger(deps).attach(),
  });

  const AuthSessionReader = new bg.AuthSessionReaderBetterAuthAdapter(config);

  return { ShieldAuth: new bg.ShieldAuthHonoStrategy({ AuthSessionReader, ...deps }), config };
}
