CREATE TABLE `locations` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`facilityId` text(36) NOT NULL,
	`creatorId` text(36) NOT NULL,
	`name` text NOT NULL,
	`status` text NOT NULL,
	`frameCaptureIntervalMinutes` integer NOT NULL,
	`frameRetentionDurationDays` integer NOT NULL,
	`createdAt` integer NOT NULL,
	`lastFrameCapturedAt` integer
);
--> statement-breakpoint
CREATE INDEX `locations_facilityId_idx` ON `locations` (`facilityId`);--> statement-breakpoint
CREATE INDEX `locations_creatorId_idx` ON `locations` (`creatorId`);--> statement-breakpoint
CREATE INDEX `locations_status_idx` ON `locations` (`status`);