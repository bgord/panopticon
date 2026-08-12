/* cSpell:disable */
import type * as bg from "@bgord/bun";
import { desc, relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { FacilityStatusEnum } from "../modules/facilities/value-objects/facility-status";
import { LocationStatusEnum } from "../modules/facilities/value-objects/location-status";
import { MotionAlarmStatusEnum } from "../modules/facilities/value-objects/motion-alarm-status";
import { SupportedLanguages } from "../modules/supported-languages";

const id = text("id", { length: 36 })
  .primaryKey()
  .$defaultFn(() => crypto.randomUUID());

const toEnumList = (value: Record<string, string>) => ({
  enum: Object.keys(value) as [string, ...ReadonlyArray<string>],
});

export const events = sqliteTable(
  "events",
  {
    id,
    correlationId: text("correlationId").notNull().$type<bg.CorrelationIdType>(),
    createdAt: integer("createdAt").default(sql`now`).notNull(),
    name: text("name").notNull(),
    stream: text("stream").notNull(),
    version: integer("version").notNull(),
    revision: integer("revision").notNull().default(0),
    payload: text("payload").notNull(),
  },
  (table) => [
    index("stream_idx").on(table.stream),
    // cspell:disable-next-line
    uniqueIndex("stream_revision_uidx").on(table.stream, table.revision),
  ],
);

export const facilities = sqliteTable(
  "facilities",
  {
    id: text("id", { length: 36 }).primaryKey(),
    revision: integer("revision").notNull().default(0),
    name: text("name").notNull(),
    creatorId: text("creatorId", { length: 36 }).notNull(),
    createdAt: integer("createdAt", { mode: "number" }).notNull(),
    status: text("status", toEnumList(FacilityStatusEnum)).notNull(),
  },
  (table) => [index("facilities_creatorId_idx").on(table.creatorId)],
);

export const locations = sqliteTable(
  "locations",
  {
    id: text("id", { length: 36 }).primaryKey(),
    revision: integer("revision").notNull().default(0),
    facilityId: text("facilityId", { length: 36 }).notNull(),
    creatorId: text("creatorId", { length: 36 }).notNull(),
    name: text("name").notNull(),
    status: text("status", toEnumList(LocationStatusEnum)).notNull(),
    ingestionKeyHash: text("ingestionKeyHash", { length: 64 }).notNull(),
    createdAt: integer("createdAt", { mode: "number" }).notNull(),
    frameCaptureIntervalMinutes: integer("frameCaptureIntervalMinutes", { mode: "number" }).notNull(),
    frameRetentionDurationDays: integer("frameRetentionDurationDays", { mode: "number" }).notNull(),
    lastFrameCapturedAt: integer("lastFrameCapturedAt", { mode: "number" }),
  },
  (table) => [
    index("locations_facilityId_idx").on(table.facilityId),
    index("locations_creatorId_idx").on(table.creatorId),
    index("locations_status_idx").on(table.status),
  ],
);

export const locationFrames = sqliteTable(
  "location_frames",
  {
    key: text("key").primaryKey(),
    locationId: text("locationId", { length: 36 }).notNull(),
    facilityId: text("facilityId", { length: 36 }).notNull(),
    etag: text("etag").notNull(),
    capturedAt: integer("capturedAt", { mode: "number" }).notNull(),
  },
  (table) => [
    index("location_frames_locationId_idx").on(table.locationId),
    index("location_frames_locationId_capturedAt_idx").on(table.locationId, table.capturedAt),
  ],
);

export const motionAlarms = sqliteTable(
  "motion_alarms",
  {
    id: text("id").primaryKey(),
    locationId: text("locationId", { length: 36 }).notNull(),
    facilityId: text("facilityId", { length: 36 }).notNull(),
    ownerId: text("ownerId", { length: 36 }).notNull(),
    triggerFirst: text("trigger_first").notNull(),
    triggerSecond: text("trigger_second").notNull(),
    similarity: integer("similarity", { mode: "number" }).notNull(),
    motionAlarmSimilarityThreshold: integer("motionAlarmSimilarityThreshold", { mode: "number" }).notNull(),
    motionAlarmEscalationThreshold: integer("motionAlarmEscalationThreshold", { mode: "number" }).notNull(),
    revision: integer("revision").notNull().default(0),
    status: text("status", toEnumList(MotionAlarmStatusEnum)).notNull(),
    raisedAt: integer("raisedAt", { mode: "number" }).notNull(),
    detector: text("name").notNull().default("sharp_v1"),
  },
  (table) => [index("idx_motion_alarms_location_status").on(table.locationId, table.status)],
);

export const locationAlarmSettings = sqliteTable(
  "location_alarm_settings",
  {
    id: text("id", { length: 36 }).primaryKey(),
    revision: integer("revision").notNull().default(0),
    facilityId: text("facilityId", { length: 36 }).notNull(),
    locationId: text("locationId", { length: 36 }).notNull(),
    ownerId: text("ownerId", { length: 36 }).notNull(),
    motionAlarmSimilarityThreshold: integer("motionAlarmSimilarityThreshold", { mode: "number" }).notNull(),
    motionAlarmEscalationThreshold: integer("motionAlarmEscalationThreshold", { mode: "number" }).notNull(),
    updatedAt: integer("updatedAt", { mode: "number" }).notNull(),
  },
  (table) => [
    index("location_alarm_settings_locationId_idx").on(table.locationId),
    index("location_alarm_settings_facilityId_idx").on(table.facilityId),
  ],
);

export const history = sqliteTable(
  "history",
  {
    id,
    createdAt: integer("createdAt", { mode: "number" }).notNull(),
    subject: text("subject").notNull(),
    operation: text("operation").notNull(),
    payload: text("payload"),
  },
  (table) => [
    index("history_subject_createdAt").on(table.subject, desc(table.createdAt)),
    index("history_operation_createdAt").on(table.operation, desc(table.createdAt)),
    index("history_createdAt").on(desc(table.createdAt)),
  ],
);

export const userPreferences = sqliteTable(
  "user_preferences",
  {
    id,
    userId: text("userId", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    preference: text("preference", SupportedLanguages).notNull(),
    value: text("value").notNull(),
    updatedAt: integer("updatedAt", { mode: "number" }).notNull(),
  },
  (table) => [
    uniqueIndex("user_preferences_userId_preference_uidx").on(table.userId, table.preference),
    index("user_preferences_userId_idx").on(table.userId),
    index("user_preferences_preference_idx").on(table.preference),
  ],
);

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, { fields: [userPreferences.userId], references: [users.id] }),
}));

export const userProfileAvatars = sqliteTable(
  "user_profile_avatars",
  {
    id,
    userId: text("userId", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    etag: text("etag").notNull(),
    createdAt: integer("createdAt", { mode: "number" }).notNull(),
  },
  (table) => [
    index("user_profile_avatars_userId_idx").on(table.userId),
    uniqueIndex("user_profile_avatars_userId_uniq").on(table.userId),
  ],
);

export const userProfileAvatarsRelations = relations(userProfileAvatars, ({ one }) => ({
  user: one(users, { fields: [userProfileAvatars.userId], references: [users.id] }),
}));

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .$defaultFn(() => !1)
    .notNull(),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" })
    // biome-ignore lint: lint/style/noRestrictedGlobals
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    // biome-ignore lint: lint/style/noRestrictedGlobals
    .$defaultFn(() => new Date())
    .notNull(),
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
});

export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verifications = sqliteTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  // biome-ignore lint: lint/style/noRestrictedGlobals
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  // biome-ignore lint: lint/style/noRestrictedGlobals
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
