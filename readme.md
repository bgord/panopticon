# panopticon

[![Deploy](https://github.com/bgord/panopticon/actions/workflows/deploy-server.yml/badge.svg)](https://github.com/bgord/panopticon/actions/workflows/deploy-server.yml)

[![Healthcheck](https://github.com/bgord/panopticon/actions/workflows/healthcheck.yml/badge.svg)](https://github.com/bgord/panopticon/actions/workflows/healthcheck.yml)

[Check status](https://bgord.github.io/statuses/history/panopticon)

## Configuration:

Clone the repository

```
git clone git@github.com:bgord/panopticon.git --recurse-submodules
```

Install packages

```
bun i
```

Create env files

```
cp .env.example .env.local
cp .env.example .env.test
```

Start the app

```
./bgord-scripts/server-start-local.sh
```

Run the tests

```
./bgord-scripts/test.sh
```

Generate production master key

Master key fils hould include 64 hex characters

```
bun run bgord-scripts/secrets-encrypt.ts --master-key /run/master-key.txt --input /project/path/.env.production --output /project/path/infra/secrets.enc
```

## Domain:

```
modules/
├── auth
│   ├── events
│   │   ├── ACCOUNT_CREATED_EVENT.ts
│   │   ├── ACCOUNT_DELETED_EVENT.ts
│   ├── open-host-queries
│   │   ├── user-contact.ts
│   │   └── user-directory.ts
│   ├── services
│   │   ├── email-verification-notification-composer.ts
│   │   └── password-reset-notification-composer.ts
│   └── value-objects
│       ├── password.ts
│       └── user-id.ts
├── facilities
│   ├── aggregates
│   │   ├── facility.ts
│   │   ├── location-alarm-settings.ts
│   │   ├── location.ts
│   │   └── motion-alarm.ts
│   ├── command-handlers
│   │   ├── handleFacilityCreateCommand.ts
│   │   ├── handleFacilityDeleteCommand.ts
│   │   ├── handleLocationAlarmSettingsCreateCommand.ts
│   │   ├── handleLocationAlarmSettingsSimilarityThresholdChangeCommand.ts
│   │   ├── handleLocationArmCommand.ts
│   │   ├── handleLocationDeleteCommand.ts
│   │   ├── handleLocationDisarmCommand.ts
│   │   ├── handleLocationFrameCaptureCommand.ts
│   │   ├── handleLocationFrameCaptureIntervalChangeCommand.ts
│   │   ├── handleLocationFrameRetentionDurationChangeCommand.ts
│   │   ├── handleLocationRegisterCommand.ts
│   │   ├── handleMotionAlarmDismissCommand.ts
│   │   ├── handleMotionAlarmEscalateCommand.ts
│   │   ├── handleMotionAlarmRaiseCommand.ts
│   │   ├── handleMotionAlarmResolveCommand.ts
│   ├── commands
│   │   ├── FACILITY_CREATE_COMMAND.ts
│   │   ├── FACILITY_DELETE_COMMAND.ts
│   │   ├── LOCATION_ALARM_SETTINGS_CREATE_COMMAND.ts
│   │   ├── LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGE_COMMAND.ts
│   │   ├── LOCATION_ARM_COMMAND.ts
│   │   ├── LOCATION_DELETE_COMMAND.ts
│   │   ├── LOCATION_DISARM_COMMAND.ts
│   │   ├── LOCATION_FRAME_CAPTURE_COMMAND.ts
│   │   ├── LOCATION_FRAME_CAPTURE_INTERVAL_CHANGE_COMMAND.ts
│   │   ├── LOCATION_FRAME_RETENTION_DURATION_CHANGE_COMMAND.ts
│   │   ├── LOCATION_REGISTER_COMMAND.ts
│   │   ├── MOTION_ALARM_DISMISS_COMMAND.ts
│   │   ├── MOTION_ALARM_ESCALATE_COMMAND.ts
│   │   ├── MOTION_ALARM_RAISE_COMMAND.ts
│   │   └── MOTION_ALARM_RESOLVE_COMMAND.ts
│   ├── events
│   │   ├── FACILITY_CREATED_EVENT.ts
│   │   ├── FACILITY_DELETED_EVENT.ts
│   │   ├── LOCATION_ALARM_SETTINGS_CREATED_EVENT.ts
│   │   ├── LOCATION_ALARM_SETTINGS_SIMILARITY_THRESHOLD_CHANGED_EVENT.ts
│   │   ├── LOCATION_ARMED_EVENT.ts
│   │   ├── LOCATION_DELETED_EVENT.ts
│   │   ├── LOCATION_DISARMED_EVENT.ts
│   │   ├── LOCATION_FRAME_CAPTURE_INTERVAL_CHANGED_EVENT.ts
│   │   ├── LOCATION_FRAME_CAPTURED_EVENT.ts
│   │   ├── LOCATION_FRAME_RETENTION_DURATION_CHANGED_EVENT.ts
│   │   ├── LOCATION_FRAMES_PURGED_EVENT.ts
│   │   ├── LOCATION_REGISTERED_EVENT.ts
│   │   ├── LOCATION_SNAPSHOT_EVENT.ts
│   │   ├── MOTION_ALARM_DISMISSED_EVENT.ts
│   │   ├── MOTION_ALARM_ESCALATED_EVENT.ts
│   │   ├── MOTION_ALARM_RAISED_EVENT.ts
│   │   └── MOTION_ALARM_RESOLVED_EVENT.ts
│   ├── invariants
│   │   ├── facilities-per-user-limit.ts
│   │   ├── facility-is-active.ts
│   │   ├── facility-is-owned-by-requester.ts
│   │   ├── frame-constraints.ts
│   │   ├── location-alarm-settings-change-allowed.ts
│   │   ├── location-alarm-settings-similarity-threshold-has-changed.ts
│   │   ├── location-can-be-armed.ts
│   │   ├── location-can-be-changed.ts
│   │   ├── location-can-be-deleted.ts
│   │   ├── location-can-be-disarmed.ts
│   │   ├── location-frame-capture-authorization.ts
│   │   ├── location-frame-capture-interval-elapsed.ts
│   │   ├── location-frame-capture-interval-has-changed.ts
│   │   ├── location-frame-retention-duration-has-changed.ts
│   │   ├── location-is-armed.ts
│   │   ├── location-motion-alarm-present.ts
│   │   ├── locations-per-facility-limit.ts
│   │   ├── motion-alarm-belongs-to-requester.ts
│   │   ├── motion-alarm-can-be-escalated.ts
│   │   └── motion-alarm-is-actionable.ts
│   ├── job-handlers
│   │   ├── location-delete-job.handler.ts
│   │   └── location-frames-cleanup-job.handler.ts
│   ├── jobs
│   │   ├── LOCATION_DELETE_JOB.ts
│   │   └── LOCATION_FRAMES_CLEANUP_JOB.ts
│   ├── policies
│   │   ├── facility-deleter.ts
│   │   ├── location-alarm-settings-creator.ts
│   │   ├── location-cleanup-scheduler.ts
│   │   ├── location-deleter.ts
│   │   └── playground-creator.ts
│   ├── ports
│   │   ├── facility-repository.ts
│   │   ├── location-alarm-settings-repository.ts
│   │   ├── location-frames-deleter.ts
│   │   ├── location-repository.ts
│   │   ├── motion-alarm-repository.ts
│   │   └── motion-detector.ts
│   ├── queries
│   │   ├── get-corresponding-location-frame.ts
│   │   ├── get-facility-count-per-user.ts
│   │   ├── get-location-alarm-settings.ts
│   │   ├── get-location-configuration.ts
│   │   ├── get-location-count-per-facility.ts
│   │   ├── get-location-owner.ts
│   │   ├── list-expired-location-frames.ts
│   │   ├── list-facilities-for-user.ts
│   │   ├── list-facility-location-ids.ts
│   │   ├── list-facility-locations.ts
│   │   ├── list-location-frame-keys.ts
│   │   ├── list-location-frames.ts
│   │   ├── list-location-motion-alarms.ts
│   │   ├── list-locations-retentions.ts
│   │   ├── list-motion-alarms-to-escalate.ts
│   │   └── location-has-active-motion-alarm.ts
│   ├── sagas
│   │   ├── motion-alarm-escalator.ts
│   │   └── motion-detection.ts
│   ├── services
│   │   ├── location-configuration.ts
│   │   ├── motion-alarm-escalation-notification-composer.ts
│   │   └── motion-detection-notification-composer.ts
│   └── value-objects
│       ├── facility-id.ts
│       ├── facility-name.ts
│       ├── facility-snapshot.ts
│       ├── facility-status.ts
│       ├── frame-capture-interval-minutes.ts
│       ├── frame-capture-interval-minutes.validation.ts
│       ├── frame-key.ts
│       ├── frame-max-side.ts
│       ├── frame-max-size.ts
│       ├── frame-mime-registry.ts
│       ├── frame-retention-duration.ts
│       ├── frame-retention-duration.validation.ts
│       ├── frame-side.ts
│       ├── frame-snapshot.ts
│       ├── location-alarm-settings-id.ts
│       ├── location-alarm-settings-snapshot.ts
│       ├── location-id.ts
│       ├── location-name.ts
│       ├── location-snapshot.ts
│       ├── location-status.ts
│       ├── motion-alarm-id.ts
│       ├── motion-alarm-similarity-threshold-validation.ts
│       ├── motion-alarm-snapshot.ts
│       ├── motion-alarm-status.ts
│       ├── motion-detection-similarity.ts
│       └── motion-detector-name.ts
├── languages.ts
├── preferences
│   ├── command-handlers
│   │   ├── handleRemoveProfileAvatarCommand.ts
│   │   ├── handleUpdateProfileAvatarCommand.ts
│   ├── commands
│   │   ├── REMOVE_PROFILE_AVATAR_COMMAND.ts
│   │   └── UPDATE_PROFILE_AVATAR_COMMAND.ts
│   ├── events
│   │   ├── PROFILE_AVATAR_REMOVED_EVENT.ts
│   │   └── PROFILE_AVATAR_UPDATED_EVENT.ts
│   ├── invariants
│   │   └── profile-avatar-constraints.ts
│   ├── policies
│   │   ├── profile-avatar-eraser.ts
│   │   └── set-default-user-language.ts
│   └── value-objects
│       ├── profile-avatar-key.ts
│       ├── profile-avatar-max-side.ts
│       ├── profile-avatar-max-size.ts
│       ├── profile-avatar-mime-registry.ts
│       └── profile-avatar-side.ts
└── supported-languages.ts
```

## App:

```
app/
├── http
│   ├── error-handler.ts
│   ├── facilities
│   │   ├── facility-create.ts
│   │   ├── facility-delete.ts
│   │   ├── facility-list-for-user.ts
│   │   ├── facility-location-list.ts
│   │   ├── location-alarm-settings-similarity-threshold-change.ts
│   │   ├── location-arm.ts
│   │   ├── location-configuration-get.ts
│   │   ├── location-delete.ts
│   │   ├── location-disarm.ts
│   │   ├── location-frame-capture-interval-change.ts
│   │   ├── location-frame-capture.ts
│   │   ├── location-frame-get.ts
│   │   ├── location-frame-retention-duration-change.ts
│   │   ├── location-frames-video.ts
│   │   ├── location-list-frames.ts
│   │   ├── location-list-motion-alarms.ts
│   │   ├── location-register.ts
│   │   ├── motion-alarm-dismiss.ts
│   │   └── motion-alarm-resolve.ts
│   ├── history
│   │   ├── history-list.ts
│   └── preferences
│       ├── get-profile-avatar.ts
│       ├── remove-profile-avatar.ts
│       ├── update-profile-avatar.ts
│       └── update-user-language.ts
└── services
    ├── facility-create.form.ts
    ├── location-create.form.ts
    └── motion-alarm-form.ts
```

## Infra:

```
infra/
├── adapters
│   ├── auth
│   │   ├── user-contact.adapter.ts
│   │   └── user-directory.adapter.ts
│   ├── facilities
│   │   ├── facility-repository.adapter.ts
│   │   ├── get-corresponding-location-frame.adapter.ts
│   │   ├── get-facility-count-per-user.adapter.ts
│   │   ├── get-location-alarm-settings.adapter.ts
│   │   ├── get-location-configuration.adapter.ts
│   │   ├── get-location-count-per-facility.adapter.ts
│   │   ├── get-location-owner.adapter.ts
│   │   ├── list-expired-location-frames.adapter.ts
│   │   ├── list-facilities-for-user.adapter.ts
│   │   ├── list-facility-location-ids.adapter.ts
│   │   ├── list-facility-locations.adapter.ts
│   │   ├── list-location-frame-keys.adapter.ts
│   │   ├── list-location-frames.adapter.ts
│   │   ├── list-location-motion-alarms.adapter.ts
│   │   ├── list-locations-retentions.adapter.ts
│   │   ├── list-motion-alarms-to-escalate.adapter.ts
│   │   ├── location-alarm-settings-repository.adapter.ts
│   │   ├── location-frames-deleter.adapter.ts
│   │   ├── location-has-active-motion-alarm.adapter.ts
│   │   ├── location-repository.adapter.ts
│   │   ├── motion-alarm-repository.adapter.ts
│   │   └── motion-detector.adapter.ts
│   ├── history
│   │   ├── history-projection.adapter.ts
│   │   ├── history-reader.adapter.ts
│   │   ├── history-writer.adapter.ts
│   ├── preferences
│   │   ├── user-language-ohq.adapter.ts
│   │   └── user-language-query.adapter.ts
│   └── system
│       ├── atomic-file-writer.adapter.ts
│       ├── certificate-inspector.adapter.ts
│       ├── clock.adapter.ts
│       ├── disk-space-checker.adapter.ts
│       ├── file-cleaner.adapter.ts
│       ├── file-inspection.adapter.ts
│       ├── file-reader-json.adapter.ts
│       ├── file-renamer.adapter.ts
│       ├── file-writer.adapter.ts
│       ├── hash-file.adapter.ts
│       ├── id-provider.adapter.ts
│       ├── image-info.adapter.ts
│       ├── image-processor.adapter.ts
│       ├── logger.adapter.ts
│       ├── mailer.adapter.ts
│       ├── nonce-provider.adapter.ts
│       ├── remote-file-storage.adapter.ts
│       ├── secure-key-generator.ts
│       ├── sleeper.adapter.ts
│       ├── temporary-file.adapter.ts
│       ├── timekeeper.adapter.ts
│       ├── timeout-runner.adapter.ts
│       └── tmp
├── bootstrap.ts
├── config.ts
├── db.ts
├── e2e
│   └── home.spec.ts
├── env.ts
├── projections
│   ├── facility.projector.ts
│   ├── history.projector.ts
│   ├── location-alarm-settings.projector.ts
│   ├── location-frame.projector.ts
│   ├── location.projector.ts
│   ├── motion-alarm.projector.ts
│   ├── preferences.projector.ts
│   └── profile-avatars.projector.ts
├── register-command-handlers.ts
├── register-cron-tasks.ts
├── register-event-handlers.ts
├── register-sse-handlers.ts
├── schema.ts
├── tools
│   ├── build-info-config.adapter.ts
│   ├── command-bus.ts
│   ├── cron-scheduler.adapter.ts
│   ├── event-bus.ts
│   ├── event-handler.ts
│   ├── event-store.ts
│   ├── hash-content.strategy.ts
│   ├── job-queue.adapter.ts
│   ├── prerequisites.ts
│   ├── shield-auth.strategy.ts
│   ├── shield-basic-auth.strategy.ts
│   ├── shield-captcha.strategy.ts
│   ├── shield-rate-limit.strategy.ts
│   ├── shield-security.strategy.ts
│   ├── shield-timeout.strategy.ts
│   ├── sse-registry.adapter.ts
│   └── translations-provider.adapter.ts
└── translations
    ├── en.json
    └── pl.json
```
