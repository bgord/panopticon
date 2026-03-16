import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type * as z from "zod/v4";
import type { AccountCreatedEvent, AccountDeletedEvent } from "+auth/events";
import type { FacilityEvent, LocationEvent } from "+facilities/aggregates";
import { db } from "+infra/db";
import type { EnvironmentResultType } from "+infra/env";
import * as schema from "+infra/schema";
import type { ProfileAvatarRemovedEvent, ProfileAvatarUpdatedEvent } from "+preferences/events";

type Dependencies = { EventBus: bg.EventBusPort<AcceptedEventType>; Logger: bg.LoggerPort };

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

type AcceptedEventType = z.infer<AcceptedEvent>;

export function createEventStore(
  Env: EnvironmentResultType,
  deps: Dependencies,
): bg.EventStorePort<AcceptedEventType> {
  const revision = new bg.EventRevisionAssignerAdapter();
  const serializer = new bg.EventSerializerJsonAdapter();

  const finder: bg.EventFinderPort = {
    find: async (stream, names) =>
      db
        .select()
        .from(schema.events)
        .orderBy(asc(schema.events.revision))
        .where(and(eq(schema.events.stream, stream), inArray(schema.events.name, names))),
  };

  const inserter: bg.EventInserterPort = {
    insert: async (incoming) => {
      const { stream } = incoming[0] as { stream: bg.EventStreamType };

      return db.transaction(async (tx) => {
        const current = await tx
          .select({ max: sql<number>`max(${schema.events.revision})` })
          .from(schema.events)
          .where(eq(schema.events.stream, stream));

        const rows = revision.assign(incoming, current[0]?.max);

        try {
          await tx.insert(schema.events).values([...rows]);

          return rows;
        } catch (error: any) {
          if (error.code === "SQLITE_CONSTRAINT") throw new Error(tools.RevisionError.Mismatch);
          throw error;
        }
      });
    },
  };

  const EventStore = new bg.EventStoreAdapter<AcceptedEventType>({ finder, inserter, serializer });

  const EventStoreDispatching = new bg.EventStoreDispatchingAdapter<AcceptedEventType>({
    inner: EventStore,
    ...deps,
  });

  const EventStoreWithLogger = new bg.EventStoreWithLoggerAdapter<AcceptedEventType>({
    inner: EventStoreDispatching,
    ...deps,
  });

  return {
    [bg.NodeEnvironmentEnum.local]: EventStoreWithLogger,
    [bg.NodeEnvironmentEnum.test]: new bg.EventStoreAdapter<AcceptedEventType>({
      finder,
      inserter: new bg.EventInserterNoopAdapter(),
      serializer,
    }),
    [bg.NodeEnvironmentEnum.staging]: EventStoreWithLogger,
    [bg.NodeEnvironmentEnum.production]: EventStoreWithLogger,
  }[Env.type];
}
