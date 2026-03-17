import * as bg from "@bgord/bun";
import { eq } from "drizzle-orm";
import * as v from "valibot";
import * as Auth from "+auth";
import { bootstrap } from "+infra/bootstrap";
import { db } from "+infra/db";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as Schema from "+infra/schema";

(async function main() {
  const di = await bootstrap();

  registerEventHandlers(di);
  registerCommandHandlers(di);

  const now = di.Adapters.System.Clock.now();
  const correlationId = di.Adapters.System.IdProvider.generate();

  await bg.CorrelationStorage.run(correlationId, async () => {
    await db.delete(Schema.events);
    console.log("[x] Cleared events");

    await db.delete(Schema.history);
    console.log("[x] Cleared history");

    await db.delete(Schema.userPreferences);
    console.log("[x] Cleared userPreferences");

    await db.delete(Schema.accounts);
    console.log("[x] Cleared accounts");

    await db.delete(Schema.users);
    console.log("[x] Cleared users");

    await db.delete(Schema.sessions);
    console.log("[x] Cleared sessions");

    await db.delete(Schema.verifications);
    console.log("[x] Cleared verifications");

    await Promise.all(
      [
        { email: "admin@example.com", password: "1234567890" },
        { email: "user@example.com", password: "1234567890" },
      ].map(async (user, index) => {
        const result = await di.Tools.Auth.config.api.signUpEmail({
          body: { email: user.email, name: user.email, password: user.password },
        });

        await db.update(Schema.users).set({ emailVerified: true }).where(eq(Schema.users.email, user.email));

        const event = v.parse(Auth.Events.AccountCreatedEvent, {
          ...bg.createEventEnvelope(`account_${result.user.id}`, di.Adapters.System),
          name: Auth.Events.ACCOUNT_CREATED_EVENT,
          payload: { userId: result.user.id, timestamp: now.ms },
        } satisfies Auth.Events.AccountCreatedEventType);

        await di.Tools.EventStore.save([event]);

        console.log(`[✓] User ${index + 1} created`);

        return result;
      }),
    );

    process.exit(0);
  });
})();
