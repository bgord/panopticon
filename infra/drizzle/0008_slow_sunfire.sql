PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_motion_alarms` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`locationId` text(36) NOT NULL,
	`facilityId` text(36) NOT NULL,
	`ownerId` text(36) NOT NULL,
	`trigger_first` text NOT NULL,
	`trigger_second` text NOT NULL,
	`similarity` integer NOT NULL,
	`motionAlarmSimilarityThreshold` integer NOT NULL,
	`motionAlarmEscalationThreshold` integer NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`status` text NOT NULL,
	`raisedAt` integer NOT NULL,
	`name` text DEFAULT 'sharp_v1' NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_motion_alarms`("id", "locationId", "facilityId", "ownerId", "trigger_first", "trigger_second", "similarity", "motionAlarmSimilarityThreshold", "motionAlarmEscalationThreshold", "revision", "status", "raisedAt", "name") SELECT "id", "locationId", "facilityId", "ownerId", "trigger_first", "trigger_second", "similarity", "motionAlarmSimilarityThreshold", "motionAlarmEscalationThreshold", "revision", "status", "raisedAt", "name" FROM `motion_alarms`;--> statement-breakpoint
DROP TABLE `motion_alarms`;--> statement-breakpoint
ALTER TABLE `__new_motion_alarms` RENAME TO `motion_alarms`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `idx_motion_alarms_location_status` ON `motion_alarms` (`locationId`,`status`);--> statement-breakpoint
CREATE TABLE `__new_user_preferences` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`preference` text NOT NULL,
	`value` text NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_user_preferences`("id", "userId", "preference", "value", "updatedAt") SELECT "id", "userId", "preference", "value", "updatedAt" FROM `user_preferences`;--> statement-breakpoint
DROP TABLE `user_preferences`;--> statement-breakpoint
ALTER TABLE `__new_user_preferences` RENAME TO `user_preferences`;--> statement-breakpoint
CREATE UNIQUE INDEX `user_preferences_userId_preference_uidx` ON `user_preferences` (`userId`,`preference`);--> statement-breakpoint
CREATE INDEX `user_preferences_userId_idx` ON `user_preferences` (`userId`);--> statement-breakpoint
CREATE INDEX `user_preferences_preference_idx` ON `user_preferences` (`preference`);