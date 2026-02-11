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
./bgord-scripts/local-server-start.sh
```

Run the tests

```
./bgord-scripts/test-run.sh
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
├── preferences
│   ├── command-handlers
│   │   ├── handleRemoveProfileAvatarCommand.ts
│   │   ├── handleUpdateProfileAvatarCommand.ts
│   ├── commands
│   │   ├── REMOVE_PROFILE_AVATAR_COMMAND.ts
│   │   ├── UPDATE_PROFILE_AVATAR_COMMAND.ts
│   ├── events
│   │   ├── PROFILE_AVATAR_REMOVED_EVENT.ts
│   │   ├── PROFILE_AVATAR_UPDATED_EVENT.ts
│   ├── invariants
│   │   └── profile-avatar-constraints.ts
│   ├── policies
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
│   ├── history
│   │   ├── history-list.ts
│   └── preferences
│       ├── get-profile-avatar.ts
│       ├── remove-profile-avatar.ts
│       ├── update-profile-avatar.ts
│       └── update-user-language.ts
```

## Infra:

```
infra/
├── adapters
│   ├── auth
│   │   ├── user-contact.adapter.ts
│   │   └── user-directory.adapter.ts
│   ├── history
│   │   ├── history-projection.adapter.ts
│   │   ├── history-reader.adapter.ts
│   │   ├── history-writer.adapter.ts
│   ├── preferences
│   │   ├── user-language-ohq.adapter.ts
│   │   └── user-language-query.adapter.ts
│   └── system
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
│       ├── sleeper.adapter.ts
│       ├── temporary-file.adapter.ts
│       ├── timekeeper.adapter.ts
│       └── timeout-runner.adapter.ts
├── bootstrap.ts
├── db.ts
├── depcruise.webpack.cjs
├── e2e
│   └── home.spec.ts
├── env.ts
├── profile-avatars
├── projections
│   ├── history.projector.ts
│   ├── preferences.projector.ts
│   └── profile-avatars.projector.ts
├── register-command-handlers.ts
├── register-event-handlers.ts
├── schema.ts
├── tools
│   ├── build-info-repository.strategy.ts
│   ├── cache-response.ts
│   ├── command-bus.ts
│   ├── event-bus.ts
│   ├── event-handler.ts
│   ├── event-store.ts
│   ├── i18n.ts
│   ├── job-handler.adapter.ts
│   ├── jobs.ts
│   ├── prerequisites.ts
│   ├── shield-auth.strategy.ts
│   ├── shield-basic-auth.strategy.ts
│   ├── shield-captcha.strategy.ts
│   ├── shield-rate-limit.strategy.ts
│   ├── shield-security.strategy.ts
│   └── shield-timeout.strategy.ts
└── translations
    ├── en.json
    └── pl.json
```
