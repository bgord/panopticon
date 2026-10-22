/* cSpell:disable */
import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import { desc, relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import type { UserIdType } from "../modules/auth/value-objects/user-id";
import type { FacilityIdType } from "../modules/facilities/value-objects/facility-id";
import type { FacilityNameType } from "../modules/facilities/value-objects/facility-name";
import { FacilityStatusEnum } from "../modules/facilities/value-objects/facility-status";
import type { FrameCaptureIntervalMinutesType } from "../modules/facilities/value-objects/frame-capture-interval-minutes";
import type { FrameRetentionDurationDaysType } from "../modules/facilities/value-objects/frame-retention-duration";
import type { LocationAlarmSettingsIdType } from "../modules/facilities/value-objects/location-alarm-settings-id";
import type { LocationIdType } from "../modules/facilities/value-objects/location-id";
import type { LocationNameType } from "../modules/facilities/value-objects/location-name";
import { LocationStatusEnum } from "../modules/facilities/value-objects/location-status";
import type { MotionAlarmIdType } from "../modules/facilities/value-objects/motion-alarm-id";
import { MotionAlarmStatusEnum } from "../modules/facilities/value-objects/motion-alarm-status";
import type { MotionDetectionSimilarityType } from "../modules/facilities/value-objects/motion-detection-similarity";
import type { MotionDetectorNameType } from "../modules/facilities/value-objects/motion-detector-name";

const id = text("id", { length: 36 })
  .primaryKey()
  .$defaultFn(() => crypto.randomUUID());

const identifier = <T extends string>() =>
  text("id", { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID())
    .$type<T>();

const timestamp = (name: string) => integer(name, { mode: "number" }).$type<tools.TimestampValueType>();

const toEnumList = (value: Record<string, string>) => {
  const [first, ...rest] = Object.keys(value);

  if (first === undefined) throw new Error("Enum list cannot be empty");

  return { enum: [first, ...rest] satisfies [string, ...ReadonlyArray<string>] };
};

export const events = sqliteTable(
  "events",
  {
    id: identifier<bg.UUIDType>(),
    correlationId: text("correlationId").notNull().$type<bg.CorrelationIdType>(),
    createdAt: integer("createdAt")
      .default(sql`now`)
      .notNull(),
    name: text("name").notNull(),
    stream: text("stream").notNull().$type<bg.EventStreamType>(),
    version: integer("version").notNull(),
    revision: integer("revision").notNull().default(0).$type<tools.RevisionValueType>(),
    commit: text("commit").notNull().$type<bg.CommitShaValueType>(),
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
    id: identifier<FacilityIdType>(),
    revision: integer("revision").notNull().default(0).$type<tools.RevisionValueType>(),
    name: text("name").notNull().$type<FacilityNameType>(),
    creatorId: text("creatorId", { length: 36 }).notNull().$type<UserIdType>(),
    createdAt: timestamp("createdAt").notNull(),
    status: text("status", toEnumList(FacilityStatusEnum)).notNull().$type<FacilityStatusEnum>(),
  },
  (table) => [index("facilities_creatorId_idx").on(table.creatorId)],
);

export const locations = sqliteTable(
  "locations",
  {
    id: identifier<LocationIdType>(),
    revision: integer("revision").notNull().default(0).$type<tools.RevisionValueType>(),
    facilityId: text("facilityId", { length: 36 }).notNull().$type<FacilityIdType>(),
    creatorId: text("creatorId", { length: 36 }).notNull().$type<UserIdType>(),
    name: text("name").notNull().$type<LocationNameType>(),
    status: text("status", toEnumList(LocationStatusEnum)).notNull().$type<LocationStatusEnum>(),
    ingestionKeyHash: text("ingestionKeyHash", { length: 64 }).notNull().$type<bg.HashValueType>(),
    createdAt: timestamp("createdAt").notNull(),
    frameCaptureIntervalMinutes: integer("frameCaptureIntervalMinutes", {
      mode: "number",
    })
      .notNull()
      .$type<FrameCaptureIntervalMinutesType>(),
    frameRetentionDurationDays: integer("frameRetentionDurationDays", {
      mode: "number",
    })
      .notNull()
      .$type<FrameRetentionDurationDaysType>(),
    lastFrameCapturedAt: timestamp("lastFrameCapturedAt"),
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
    key: text("key").primaryKey().$type<tools.ObjectKeyType>(),
    locationId: text("locationId", { length: 36 }).notNull().$type<LocationIdType>(),
    facilityId: text("facilityId", { length: 36 }).notNull().$type<FacilityIdType>(),
    etag: text("etag").notNull().$type<bg.HashValueType>(),
    capturedAt: timestamp("capturedAt").notNull(),
  },
  (table) => [
    index("location_frames_locationId_idx").on(table.locationId),
    index("location_frames_locationId_capturedAt_idx").on(table.locationId, table.capturedAt),
  ],
);

export const motionAlarms = sqliteTable(
  "motion_alarms",
  {
    id: identifier<MotionAlarmIdType>(),
    locationId: text("locationId", { length: 36 }).notNull().$type<LocationIdType>(),
    facilityId: text("facilityId", { length: 36 }).notNull().$type<FacilityIdType>(),
    ownerId: text("ownerId", { length: 36 }).notNull().$type<UserIdType>(),
    triggerFirst: text("trigger_first").notNull().$type<tools.ObjectKeyType>(),
    triggerSecond: text("trigger_second").notNull().$type<tools.ObjectKeyType>(),
    similarity: integer("similarity", { mode: "number" }).notNull().$type<MotionDetectionSimilarityType>(),
    motionAlarmSimilarityThreshold: integer("motionAlarmSimilarityThreshold", {
      mode: "number",
    })
      .notNull()
      .$type<MotionDetectionSimilarityType>(),
    motionAlarmEscalationThreshold: integer("motionAlarmEscalationThreshold", {
      mode: "number",
    })
      .notNull()
      .$type<tools.DurationMsType>(),
    revision: integer("revision").notNull().default(0).$type<tools.RevisionValueType>(),
    status: text("status", toEnumList(MotionAlarmStatusEnum)).notNull().$type<MotionAlarmStatusEnum>(),
    raisedAt: timestamp("raisedAt").notNull(),
    detector: text("name").notNull().default("sharp_v1").$type<MotionDetectorNameType>(),
  },
  (table) => [index("idx_motion_alarms_location_status").on(table.locationId, table.status)],
);

export const locationAlarmSettings = sqliteTable(
  "location_alarm_settings",
  {
    id: identifier<LocationAlarmSettingsIdType>(),
    revision: integer("revision").notNull().default(0).$type<tools.RevisionValueType>(),
    facilityId: text("facilityId", { length: 36 }).notNull().$type<FacilityIdType>(),
    locationId: text("locationId", { length: 36 }).notNull().$type<LocationIdType>(),
    ownerId: text("ownerId", { length: 36 }).notNull().$type<UserIdType>(),
    motionAlarmSimilarityThreshold: integer("motionAlarmSimilarityThreshold", {
      mode: "number",
    })
      .notNull()
      .$type<MotionDetectionSimilarityType>(),
    motionAlarmEscalationThreshold: integer("motionAlarmEscalationThreshold", {
      mode: "number",
    })
      .notNull()
      .$type<tools.DurationMsType>(),
    updatedAt: timestamp("updatedAt").notNull(),
  },
  (table) => [
    index("location_alarm_settings_locationId_idx").on(table.locationId),
    index("location_alarm_settings_facilityId_idx").on(table.facilityId),
  ],
);

export const history = sqliteTable(
  "history",
  {
    id: identifier<bg.History.VO.HistoryIdType>(),
    createdAt: timestamp("createdAt").notNull(),
    subject: text("subject").notNull().$type<bg.History.VO.HistorySubjectType>(),
    operation: text("operation").notNull().$type<bg.History.VO.HistoryOperationType>(),
    payload: text("payload").$type<bg.History.VO.HistoryPayloadParsedType>(),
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
      .references(() => users.id, { onDelete: "cascade" })
      .$type<UserIdType>(),
    preference: text("preference", { enum: ["language"] }).notNull(),
    value: text("value").notNull(),
    updatedAt: timestamp("updatedAt").notNull(),
  },
  (table) => [
    uniqueIndex("user_preferences_userId_preference_uidx").on(table.userId, table.preference),
    index("user_preferences_userId_idx").on(table.userId),
    index("user_preferences_preference_idx").on(table.preference),
  ],
);

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, {
    fields: [userPreferences.userId],
    references: [users.id],
  }),
}));

export const userProfileAvatars = sqliteTable(
  "user_profile_avatars",
  {
    id,
    userId: text("userId", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" })
      .$type<UserIdType>(),
    key: text("key").notNull().$type<tools.ObjectKeyType>(),
    etag: text("etag").notNull().$type<bg.HashValueType>(),
    createdAt: timestamp("createdAt").notNull(),
  },
  (table) => [
    index("user_profile_avatars_userId_idx").on(table.userId),
    uniqueIndex("user_profile_avatars_userId_uniq").on(table.userId),
  ],
);

export const userProfileAvatarsRelations = relations(userProfileAvatars, ({ one }) => ({
  user: one(users, {
    fields: [userProfileAvatars.userId],
    references: [users.id],
  }),
}));

export const users = sqliteTable("users", {
  id: text("id").primaryKey().$type<UserIdType>(),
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

export const sessions = sqliteTable(
  "sessions",
  {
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
  },
  (table) => [index("sessions_userId_idx").on(table.userId)],
);

export const accounts = sqliteTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", {
      mode: "timestamp",
    }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", {
      mode: "timestamp",
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    uniqueIndex("accounts_providerId_accountId_uidx").on(table.providerId, table.accountId),
    index("accounts_userId_idx").on(table.userId),
  ],
);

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
