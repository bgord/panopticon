// cspell:disable
import { expect } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type { Session, User } from "better-auth";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Facilities from "+facilities";
import { languages } from "+languages";
import type * as Preferences from "+preferences";

// IDs
export const correlationId = v.parse(bg.CorrelationId, "00000000-0000-0000-0000-000000000000");
export const revision = new tools.Revision(0);

export const commit = bg.CommitSha.fromString("a".repeat(40)).value;

export const userId = v.parse(bg.UUID, "60aac9b2-2c16-4e94-b024-0951723e0bed");
export const anotherUserId = v.parse(bg.UUID, "cd74d060-d5de-4a81-8ffb-b2dc46cd4451");
export const historyId = v.parse(bg.History.VO.HistoryId, "8d79bd87-1709-4c15-b40c-cd0fafaa0113");
export const facilityId = v.parse(Facilities.VO.FacilityId, "00000000-1709-4c15-b40c-cd0fafaa0113");
export const locationId = v.parse(Facilities.VO.LocationId, "11111111-1709-4c15-b40c-cd0fafaa0113");
export const anotherLocationId = v.parse(Facilities.VO.LocationId, "22222222-1709-4c15-b40c-cd0fafaa0113");
export const motionAlarmId = v.parse(Facilities.VO.MotionAlarmId, "33333333-1709-4c15-b40c-cd0fafaa0113");
export const locationAlarmSettingsId = v.parse(
  Facilities.VO.LocationAlarmSettingsId,
  "44444444-1709-4c15-b40c-cd0fafaa0113",
);
export const temporaryFileId = v.parse(bg.UUID, "55555555-1709-4c15-b40c-cd0fafaa0113");

export const facilityName = v.parse(Facilities.VO.FacilityName, "house");
export const locationName = v.parse(Facilities.VO.LocationName, "entrance");
export const anotherLocationName = v.parse(Facilities.VO.LocationName, "exit");

export const frameCaptureIntervalMinutes = v.parse(Facilities.VO.FrameCaptureIntervalMinutes, 5);
export const anotherFrameCaptureIntervalMinutes = v.parse(Facilities.VO.FrameCaptureIntervalMinutes, 10);

export const frameRetentionDurationDays = v.parse(Facilities.VO.FrameRetentionDurationDays, 1);
export const anotherFrameRetentionDurationDays = v.parse(Facilities.VO.FrameRetentionDurationDays, 2);

export const motionDetectionThreshold = v.parse(Facilities.VO.MotionDetectionSimilarity, 50);
export const motionDetectionNoSimilarity = v.parse(Facilities.VO.MotionDetectionSimilarity, 0);
export const motionDetectionFullSimilarity = v.parse(Facilities.VO.MotionDetectionSimilarity, 100);

export const ingestionKeyRaw = "30".repeat(32);
export const anotherIngestionKeyRaw = "40".repeat(32);
export const ingestionKeyHash = v.parse(
  bg.HashValue,
  "854793720f2f4689265d3ac27abf926e2b67742801b8208687ed5ff4beb31f43",
);
export const anotherIngestionKeyHash = v.parse(
  bg.HashValue,
  "7ba4f2a69dc1dc97b3cddedee7004cc07b8371e89501d4e501c9c83178099309",
);

export const detector = v.parse(Facilities.VO.MotionDetectorName, "deterministic");

// Timestamps
export const T0 = tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-01T00:00:00Z"));
export const T0Date = "Wed, 01 Jan 2025 00:00:00 GMT";

export const hourHasPassedTimestamp = T0;

export const expectAnyId = expect.stringMatching(
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
);

export const secondFrameCaptureTimestamp = T0.add(tools.Duration.Minutes(frameCaptureIntervalMinutes));
export const secondWithinToleranceFrameCaptureTimestamp = T0.add(
  tools.Duration.Minutes(frameCaptureIntervalMinutes),
).subtract(Facilities.Aggregates.Location.FRAME_CAPTURE_INTERVAL_TOLERANCE);

export const motionAlarmRaisedAt = T0.subtract(
  Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD.add(
    tools.Duration.Ms(1),
  ),
);

export const ip = { server: { requestIP: () => ({ address: "127.0.0.1" }) } };

export const email = v.parse(tools.Email, "user@example.com");
export const contact = { type: "email", address: email } as const;
export const anotherEmail = "another@example.com";

export const revisionHeaders = (revision = 0) => ({
  "if-match": `W/${v.parse(tools.RevisionValue, revision)}`,
});
export const correlationIdHeaders = { "correlation-id": correlationId };
export const correlationIdAndRevisionHeaders = (revision = 0) => ({
  "if-match": `W/${v.parse(tools.RevisionValue, revision)}`,
  "correlation-id": correlationId,
});

export const etag = bg.Hash.fromString("0000000000000000000000000000000000000000000000000000000000000000");

export const head = {
  exists: true,
  etag,
  size: tools.Size.fromBytes(1234),
  lastModified: T0,
  mime: tools.Mimes.webp.mime,
};

export const profileAvatarObjectKey = v.parse(tools.ObjectKey, `users/${userId}/avatar.webp`);
export const frameObjectKey = v.parse(
  tools.ObjectKey,
  `users/${userId}/facility/${facilityId}/location/${locationId}/${T0.ms}.webp`,
);

export const secondFrameObjectKey = v.parse(
  tools.ObjectKey,
  `users/${userId}/facility/${facilityId}/location/${locationId}/${secondFrameCaptureTimestamp.ms}.webp`,
);

export const secondWithinToleranceObjectKey = v.parse(
  tools.ObjectKey,
  `users/${userId}/facility/${facilityId}/location/${locationId}/${secondWithinToleranceFrameCaptureTimestamp.ms}.webp`,
);

export const GenericFacilityCreatedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `facility_${facilityId}`),
  version: 1,
  commit,
  name: "FACILITY_CREATED_EVENT",
  payload: { facilityId, facilityName, creatorId: userId },
} satisfies Facilities.Events.FacilityCreatedEventType;

export const GenericFacilityDeletedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `facility_${facilityId}`),
  version: 1,
  commit,
  name: "FACILITY_DELETED_EVENT",
  payload: { facilityId, requesterId: userId },
} satisfies Facilities.Events.FacilityDeletedEventType;

export const GenericLocationRegisteredEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 1,
  commit,
  name: "LOCATION_REGISTERED_EVENT",
  payload: { locationId, locationName, facilityId, ingestionKeyHash, creatorId: userId },
} satisfies Facilities.Events.LocationRegisteredEventType;

export const GenericAnotherLocationRegisteredEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${anotherLocationId}`),
  version: 1,
  commit,
  name: "LOCATION_REGISTERED_EVENT",
  payload: {
    locationId: anotherLocationId,
    locationName: anotherLocationName,
    facilityId,
    ingestionKeyHash,
    creatorId: userId,
  },
} satisfies Facilities.Events.LocationRegisteredEventType;

export const GenericLocationDeletedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 1,
  commit,
  name: "LOCATION_DELETED_EVENT",
  payload: { locationId, requesterId: userId },
} satisfies Facilities.Events.LocationDeletedEventType;

export const GenericAnotherLocationDeletedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${anotherLocationId}`),
  version: 1,
  commit,
  name: "LOCATION_DELETED_EVENT",
  payload: { locationId: anotherLocationId, requesterId: userId },
} satisfies Facilities.Events.LocationDeletedEventType;

export const GenericLocationFrameCaptureIntervalChangedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 1,
  commit,
  name: "LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT",
  payload: {
    frameCaptureIntervalMinutes: anotherFrameCaptureIntervalMinutes,
    locationId,
    requesterId: userId,
  },
} satisfies Facilities.Events.LocationFrameCaptureIntervalChangedEventType;

export const GenericLocationFrameRetentionDurationChangedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 1,
  commit,
  name: "LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT",
  payload: { frameRetentionDurationDays: anotherFrameRetentionDurationDays, locationId, requesterId: userId },
} satisfies Facilities.Events.LocationFrameRetentionDurationChangedEventType;

export const GenericLocationFrameCapturedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 2,
  commit,
  name: "LOCATION_FRAME_CAPTURED_EVENT",
  payload: {
    facilityId,
    locationId,
    frameCaptureIntervalMinutes,
    timestamp: T0.ms,
    key: frameObjectKey,
    etag: etag.get(),
  },
} satisfies Facilities.Events.LocationFrameCapturedEventV2Type;

export const GenericLocationFrameCapturedSecondEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 2,
  commit,
  name: "LOCATION_FRAME_CAPTURED_EVENT",
  payload: {
    facilityId,
    locationId,
    frameCaptureIntervalMinutes,
    timestamp: secondFrameCaptureTimestamp.ms,
    key: secondFrameObjectKey,
    etag: etag.get(),
  },
} satisfies Facilities.Events.LocationFrameCapturedEventV2Type;

export const GenericLocationFrameCapturedSecondWithinToleranceEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 2,
  commit,
  name: "LOCATION_FRAME_CAPTURED_EVENT",
  payload: {
    facilityId,
    locationId,
    frameCaptureIntervalMinutes,
    timestamp: secondWithinToleranceFrameCaptureTimestamp.ms,
    key: secondWithinToleranceObjectKey,
    etag: etag.get(),
  },
} satisfies Facilities.Events.LocationFrameCapturedEventV2Type;

export const GenericLocationArmedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 1,
  commit,
  name: "LOCATION_ARMED_EVENT",
  payload: { facilityId, locationId, requesterId: userId },
} satisfies Facilities.Events.LocationArmedEventType;

export const GenericLocationDisarmedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 1,
  commit,
  name: "LOCATION_DISARMED_EVENT",
  payload: { facilityId, locationId, requesterId: userId },
} satisfies Facilities.Events.LocationDisarmedEventType;

export const GenericLocationFramesPurgedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 1,
  commit,
  name: "LOCATION_FRAMES_PURGED_EVENT",
  payload: {
    locationId,
    cutoff: T0.subtract(tools.Duration.Days(frameRetentionDurationDays)).ms,
    keys: [frameObjectKey],
  },
} satisfies Facilities.Events.LocationFramesPurgedEventType;

export const GenericLocationFramesPurgedTwoLocationsEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 1,
  commit,
  name: "LOCATION_FRAMES_PURGED_EVENT",
  payload: {
    locationId,
    cutoff: T0.subtract(tools.Duration.Days(frameRetentionDurationDays)).ms,
    keys: [frameObjectKey, secondFrameObjectKey],
  },
} satisfies Facilities.Events.LocationFramesPurgedEventType;

export const GenericMotionAlarmRaisedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `motion_alarm_${motionAlarmId}`),
  version: 2,
  commit,
  name: "MOTION_ALARM_RAISED_EVENT",
  payload: {
    motionAlarmId,
    facilityId,
    locationId,
    ownerId: userId,
    triggers: [frameObjectKey, secondFrameObjectKey],
    similarity: motionDetectionFullSimilarity,
    motionAlarmSimilarityThreshold: motionDetectionThreshold,
    motionAlarmEscalationThreshold:
      Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD.ms,
    raisedAt: motionAlarmRaisedAt.ms,
    detector,
  },
} satisfies Facilities.Events.MotionAlarmRaisedEventV2Type;

export const GenericMotionAlarmRaisedNowEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `motion_alarm_${motionAlarmId}`),
  version: 2,
  commit,
  name: "MOTION_ALARM_RAISED_EVENT",
  payload: {
    motionAlarmId,
    facilityId,
    locationId,
    ownerId: userId,
    triggers: [frameObjectKey, secondFrameObjectKey],
    similarity: motionDetectionFullSimilarity,
    motionAlarmSimilarityThreshold: motionDetectionThreshold,
    motionAlarmEscalationThreshold:
      Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD.ms,
    raisedAt: T0.ms,
    detector,
  },
} satisfies Facilities.Events.MotionAlarmRaisedEventV2Type;

export const GenericMotionAlarmEscalatedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `motion_alarm_${motionAlarmId}`),
  version: 1,
  commit,
  name: "MOTION_ALARM_ESCALATED_EVENT",
  payload: {
    facilityId,
    locationId,
    motionAlarmId,
    ownerId: userId,
  },
} satisfies Facilities.Events.MotionAlarmEscalatedEventType;

export const GenericMotionAlarmResolvedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `motion_alarm_${motionAlarmId}`),
  version: 1,
  commit,
  name: "MOTION_ALARM_RESOLVED_EVENT",
  payload: {
    facilityId,
    locationId,
    motionAlarmId,
    ownerId: userId,
  },
} satisfies Facilities.Events.MotionAlarmResolvedEventType;

export const GenericMotionAlarmDismissedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `motion_alarm_${motionAlarmId}`),
  version: 1,
  commit,
  name: "MOTION_ALARM_DISMISSED_EVENT",
  payload: {
    facilityId,
    locationId,
    motionAlarmId,
    ownerId: userId,
  },
} satisfies Facilities.Events.MotionAlarmDismissedEventType;

export const GenericLocationAlarmSettingsCreatedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_alarm_settings_${locationAlarmSettingsId}`),
  version: 1,
  commit,
  name: "LOCATION_ALARM_SETTINGS_CREATED_EVENT",
  payload: {
    locationAlarmSettingsId,
    facilityId,
    locationId,
    ownerId: userId,
    motionAlarmEscalationThreshold:
      Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD.ms,
    motionAlarmSimilarityThreshold:
      Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_SIMILARITY_THRESHOLD,
  },
} satisfies Facilities.Events.LocationAlarmSettingsCreatedEventType;

export const GenericLocationAlarmSettingsSimilarityThresholdChangedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_alarm_settings_${locationAlarmSettingsId}`),
  version: 1,
  commit,
  name: "LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT",
  payload: {
    locationAlarmSettingsId,
    facilityId,
    locationId,
    ownerId: userId,
    motionAlarmSimilarityThreshold: motionDetectionNoSimilarity,
  },
} satisfies Facilities.Events.LocationAlarmSettingsSimilarityThresholdChangedEventType;

export const GenericLocationSnapshotEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `location_${locationId}`),
  version: 1,
  commit,
  name: "LOCATION_SNAPSHOT_EVENT",
  revision: v.parse(tools.RevisionValue, 3),
  payload: {
    id: locationId,
    revision: v.parse(tools.RevisionValue, 2),
    status: Facilities.VO.LocationStatusEnum.disarmed,
    facilityId,
    frameCaptureInterval: frameCaptureIntervalMinutes,
    frameRetentionDuration: frameRetentionDurationDays,
    ingestionKeyHash,
    lastFrameCapturedAt: T0.ms,
    name: locationName,
    creatorId: userId,
  },
} satisfies Facilities.Events.LocationSnapshotEventType;

export const GenericHourHasPassedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, "passage_of_time"),
  version: 1,
  commit,
  name: "HOUR_HAS_PASSED_EVENT",
  payload: { timestamp: hourHasPassedTimestamp.ms },
} satisfies bg.System.Events.HourHasPassedEventType;

export const GenericAccountCreatedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `account_${userId}`),
  version: 1,
  commit,
  name: "ACCOUNT_CREATED_EVENT",
  payload: { userId, timestamp: T0.ms },
} satisfies Auth.Events.AccountCreatedEventType;

export const GenericAccountDeletedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `account_${userId}`),
  version: 1,
  commit,
  name: "ACCOUNT_DELETED_EVENT",
  payload: { userId, timestamp: T0.ms },
} satisfies Auth.Events.AccountDeletedEventType;

export const GenericUserLanguageSetEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `preferences_${userId}`),
  version: 1,
  commit,
  name: "USER_LANGUAGE_SET_EVENT",
  payload: { userId, language: languages.supported.en },
} satisfies bg.Preferences.Events.UserLanguageSetEventType;

export const GenericUserLanguageSetPLEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `preferences_${userId}`),
  version: 1,
  commit,
  name: "USER_LANGUAGE_SET_EVENT",
  payload: { userId, language: languages.supported.pl },
} satisfies bg.Preferences.Events.UserLanguageSetEventType;

export const GenericProfileAvatarUpdatedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `preferences_${userId}`),
  version: 1,
  commit,
  name: "PROFILE_AVATAR_UPDATED_EVENT",
  payload: { userId, key: profileAvatarObjectKey, etag: etag.get() },
} satisfies Preferences.Events.ProfileAvatarUpdatedEventType;

export const GenericProfileAvatarRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: v.parse(bg.EventStream, `preferences_${userId}`),
  version: 1,
  commit,
  name: "PROFILE_AVATAR_REMOVED_EVENT",
  payload: { userId },
} satisfies Preferences.Events.ProfileAvatarRemovedEventType;

export const GenericLocationFramesCleanupJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "LOCATION_FRAMES_CLEANUP_JOB",
  revision: revision.value,
  payload: {
    locationId,
    cutoff: T0.subtract(tools.Duration.Days(frameRetentionDurationDays)).ms,
  },
} satisfies Facilities.Jobs.LocationFramesCleanupJobType;

export const GenericLocationDeleteJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "LOCATION_DELETE_JOB",
  revision: revision.value,
  payload: { locationId },
} satisfies Facilities.Jobs.LocationDeleteJobType;

export const user = {
  name: email,
  email: email,
  emailVerified: false,
  image: null,
  // biome-ignore lint: lint/style/noRestrictedGlobals
  createdAt: new Date(),
  // biome-ignore lint: lint/style/noRestrictedGlobals
  updatedAt: new Date(),
  id: userId,
} satisfies User;

export const anotherUser = {
  name: anotherEmail,
  email: anotherEmail,
  emailVerified: false,
  image: null,
  // biome-ignore lint: lint/style/noRestrictedGlobals
  createdAt: new Date(),
  // biome-ignore lint: lint/style/noRestrictedGlobals
  updatedAt: new Date(),
  id: anotherUserId,
} satisfies User;

export const session: Session = {
  // biome-ignore lint: lint/style/noRestrictedGlobals
  expiresAt: new Date(),
  token: "wyNm82TTSvBtxXSh1mb7lZJ4WF557tv4",
  // biome-ignore lint: lint/style/noRestrictedGlobals
  createdAt: new Date(),
  // biome-ignore lint: lint/style/noRestrictedGlobals
  updatedAt: new Date(),
  ipAddress: "",
  userAgent: "Mozilla/5.0",
  userId,
  id: "JUFCrqCBwFT3MCJV0mAVYSXtLJOkNBVN",
};

export const anotherSession: Session = {
  // biome-ignore lint: lint/style/noRestrictedGlobals
  expiresAt: new Date(),
  token: "XFgejTtN28QI8cDEmE9Yb09yxRwQuGj0",
  // biome-ignore lint: lint/style/noRestrictedGlobals
  createdAt: new Date(),
  // biome-ignore lint: lint/style/noRestrictedGlobals
  updatedAt: new Date(),
  ipAddress: "",
  userAgent: "Mozilla/5.0",
  userId,
  id: "xXHd0LUChE6NiYnQXc8mwij7jjp5kUhs",
};

export const auth = { user, session, path: "/get-session", options: {} } as const;

export const anotherAuth = {
  user: anotherUser,
  session: anotherSession,
  path: "/get-session",
  options: {},
} as const;

export const facility: Facilities.VO.FacilitySnapshot = {
  id: facilityId,
  revision: revision.value,
  name: facilityName,
  creatorId: userId,
  createdAt: T0.ms,
  status: Facilities.VO.FacilityStatusEnum.active,
};

export const location: Facilities.VO.LocationSnapshot = {
  id: locationId,
  revision: revision.value,
  facilityId: facilityId,
  creatorId: userId,
  name: locationName,
  status: Facilities.VO.LocationStatusEnum.disarmed,
  ingestionKeyHash,
  createdAt: T0.ms,
  frameCaptureIntervalMinutes,
  frameRetentionDurationDays,
  lastFrameCapturedAt: T0.ms,
};

export const frame: Facilities.VO.FrameSnapshot = {
  key: frameObjectKey,
  facilityId,
  locationId,
  capturedAt: T0.ms,
  etag: etag.get(),
};

export const motionAlarm: Facilities.VO.MotionAlarmSnapshot = {
  id: motionAlarmId,
  facilityId,
  locationId,
  ownerId: userId,
  revision: revision.value,
  triggerFirst: frameObjectKey,
  triggerSecond: secondFrameObjectKey,
  similarity: motionDetectionFullSimilarity,
  motionAlarmSimilarityThreshold: motionDetectionThreshold,
  status: Facilities.VO.MotionAlarmStatusEnum.raised,
  raisedAt: T0.ms,
  detector,
};

export const motionAlarmToEscalate: Facilities.VO.MotionAlarmSnapshot = {
  id: motionAlarmId,
  facilityId,
  locationId,
  ownerId: userId,
  revision: revision.value,
  triggerFirst: frameObjectKey,
  triggerSecond: secondFrameObjectKey,
  similarity: motionDetectionFullSimilarity,
  motionAlarmSimilarityThreshold: motionDetectionThreshold,
  status: Facilities.VO.MotionAlarmStatusEnum.raised,
  raisedAt: motionAlarmRaisedAt.ms,
  detector,
};

export const locationAlarmSettings: Facilities.VO.LocationAlarmSettingsSnapshot = {
  id: locationAlarmSettingsId,
  facilityId,
  locationId,
  ownerId: userId,
  revision: revision.value,
  motionAlarmSimilarityThreshold: motionDetectionThreshold,
  motionAlarmEscalationThreshold:
    Facilities.Aggregates.LocationAlarmSettings.DEFAULT_MOTION_ALARM_ESCALATION_THRESHOLD.ms,
  updatedAt: T0.ms,
};

export const IntentionalError = "intentional.error" as const;
export const throwIntentionalError = () => {
  throw new Error(IntentionalError);
};
export const throwIntentionalErrorAsync = async () => {
  throw new Error(IntentionalError);
};

export const historyItem = {
  id: v.parse(bg.History.VO.HistoryId, correlationId),
  operation: v.parse(bg.History.VO.HistoryOperation, "location.armed"),
  subject: v.parse(bg.History.VO.HistorySubject, locationId),
  payload: v.parse(bg.History.VO.HistoryPayload, {}),
  createdAt: T0.ms,
};

export const stream = () => new ReadableStream({ start: (controller) => controller.close() });

export const SendEmailJobMotionDetected = {
  id: expectAnyId,
  correlationId: correlationId,
  createdAt: T0.ms,
  name: "SEND_EMAIL_JOB",
  revision: revision.value,
  payload: {
    subject: v.parse(bg.MailerSubject, "PANOPTICON - motion detected"),
    html: v.parse(bg.MailerContentHtml, `${facilityId}/${locationId}`),
    to: contact.address,
    from: v.parse(tools.Email, "abc@example.com"),
  },
} satisfies bg.System.Jobs.SendEmailJobType;

export const SendEmailJobMotionAlarmEscalated = {
  id: expectAnyId,
  correlationId: correlationId,
  createdAt: T0.ms,
  name: "SEND_EMAIL_JOB",
  revision: revision.value,
  payload: {
    subject: v.parse(bg.MailerSubject, "PANOPTICON - motion alarm escalation"),
    html: v.parse(bg.MailerContentHtml, `${facilityId}/${locationId}/${motionAlarmId}`),
    to: contact.address,
    from: v.parse(tools.Email, "abc@example.com"),
  },
} satisfies bg.System.Jobs.SendEmailJobType;

export const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], "image.png");

export const pngWithSpaces = new File(
  [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  "My Photo.png",
);

export const fileWithoutExtension = new File(
  [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  "image",
);
