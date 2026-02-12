import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type * as z from "zod/v4";
import type { AccountCreatedEvent, AccountDeletedEvent } from "+auth/events";
import type { FacilityEvent, LocationEvent } from "+facilities/aggregates";
import { db } from "+infra/db";
import * as schema from "+infra/schema";
import type { EventBusType } from "+infra/tools/event-bus";
import type { ProfileAvatarRemovedEvent, ProfileAvatarUpdatedEvent } from "+preferences/events";

type Dependencies = { EventBus: EventBusType };

export type AcceptedEvent =
  | FacilityEvent
  | LocationEvent
  | typeof bg.System.Events.HourHasPassedEvent
  | typeof bg.System.Events.SecurityViolationDetectedEvent
  | typeof AccountCreatedEvent
  | typeof AccountDeletedEvent
  | typeof bg.History.Events.HistoryClearedEvent
  | typeof bg.History.Events.HistoryPopulatedEvent
  | typeof bg.Preferences.Events.UserLanguageSetEvent
  | typeof ProfileAvatarUpdatedEvent
  | typeof ProfileAvatarRemovedEvent;

export function createEventStore(deps: Dependencies) {
  return new bg.DispatchingEventStore<AcceptedEvent>(
    {
      finder: (stream: bg.EventStreamType, acceptedEventsNames: ReadonlyArray<bg.EventNameType>) =>
        db
          .select()
          .from(schema.events)
          .orderBy(asc(schema.events.revision))
          .where(and(eq(schema.events.stream, stream), inArray(schema.events.name, acceptedEventsNames))),

      inserter: async (incoming: ReadonlyArray<z.infer<bg.GenericParsedEventSchema>>) => {
        const { stream } = incoming[0] as { stream: bg.EventStreamType };

        return db.transaction(async (tx) => {
          const current = await tx
            .select({ max: sql<number>`max(${schema.events.revision})` })
            .from(schema.events)
            .where(eq(schema.events.stream, stream));

          const max = current[0]?.max ?? bg.DispatchingEventStore.EMPTY_STREAM_REVISION;

          const rows: Array<z.infer<bg.GenericParsedEventSchema>> = incoming.map((event, order) => ({
            ...event,
            revision: max + order + 1,
          }));

          try {
            await tx.insert(schema.events).values(rows);
            return rows;
          } catch (e: any) {
            if (e.code === "SQLITE_CONSTRAINT") throw new Error(tools.RevisionError.Mismatch);
            throw e;
          }
        });
      },
    },
    deps.EventBus,
  );
}

export type EventStoreType = ReturnType<typeof createEventStore>;
