PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_locations` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`facilityId` text(36) NOT NULL,
	`creatorId` text(36) NOT NULL,
	`name` text NOT NULL,
	`status` text NOT NULL,
	`ingestionKeyHash` text(64) NOT NULL,
	`createdAt` integer NOT NULL,
	`frameCaptureIntervalMinutes` integer NOT NULL,
	`frameRetentionDurationDays` integer NOT NULL,
	`lastFrameCapturedAt` integer
);
--> statement-breakpoint
INSERT INTO `__new_locations`("id", "revision", "facilityId", "creatorId", "name", "status", "ingestionKeyHash", "createdAt", "frameCaptureIntervalMinutes", "frameRetentionDurationDays", "lastFrameCapturedAt") SELECT "id", "revision", "facilityId", "creatorId", "name", "status", "ingestionKeyHash", "createdAt", "frameCaptureIntervalMinutes", "frameRetentionDurationDays", "lastFrameCapturedAt" FROM `locations`;--> statement-breakpoint
DROP TABLE `locations`;--> statement-breakpoint
ALTER TABLE `__new_locations` RENAME TO `locations`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `locations_facilityId_idx` ON `locations` (`facilityId`);--> statement-breakpoint
CREATE INDEX `locations_creatorId_idx` ON `locations` (`creatorId`);--> statement-breakpoint
CREATE INDEX `locations_status_idx` ON `locations` (`status`);