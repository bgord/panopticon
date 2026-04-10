import * as bg from "@bgord/bun";
import { eq } from "drizzle-orm";
import * as Auth from "+auth";
import { bootstrap } from "+infra/bootstrap";
import { db } from "+infra/db";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as Schema from "+infra/schema";

const tables = [
  Schema.events,
  Schema.facilities,
  Schema.locations,
  Schema.locationFrames,
  Schema.history,
  Schema.userPreferences,
  Schema.accounts,
  Schema.users,
  Schema.sessions,
  Schema.verifications,
];

const users = [
  { email: "admin@example.com", password: "1234567890" },
  { email: "user@example.com", password: "1234567890" },
];

(async function main() {
  for (const table of tables) await db.delete(table);

  const di = await bootstrap();

  registerEventHandlers(di);
  registerCommandHandlers(di);

  const now = di.Adapters.System.Clock.now();
  const correlationId = di.Adapters.System.IdProvider.generate();

  await bg.CorrelationStorage.run(correlationId, async () => {
    await Promise.all(
      users.map(async (user, index) => {
        const result = await di.Tools.Auth.config.api.signUpEmail({
          body: { email: user.email, name: user.email, password: user.password },
        });

        await db.update(Schema.users).set({ emailVerified: true }).where(eq(Schema.users.email, user.email));

        const event = bg.event(
          Auth.Events.AccountCreatedEvent,
          `account_${result.user.id}`,
          { userId: result.user.id, timestamp: now.ms },
          di.Adapters.System,
        );

        await di.Tools.EventStore.save([event]);

        console.log(`[✓] User ${index + 1} created`);

        return result;
      }),
    );

    process.exit(0);
  });
})();
