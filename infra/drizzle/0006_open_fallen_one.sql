PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_location_frames` (
	`key` text PRIMARY KEY NOT NULL,
	`locationId` text(36) NOT NULL,
	`facilityId` text(36) NOT NULL,
	`etag` text NOT NULL,
	`capturedAt` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_location_frames`("key", "locationId", "facilityId", "etag", "capturedAt") SELECT "key", "locationId", "facilityId", "etag", "capturedAt" FROM `location_frames`;--> statement-breakpoint
DROP TABLE `location_frames`;--> statement-breakpoint
ALTER TABLE `__new_location_frames` RENAME TO `location_frames`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `location_frames_locationId_idx` ON `location_frames` (`locationId`);--> statement-breakpoint
CREATE INDEX `location_frames_locationId_capturedAt_idx` ON `location_frames` (`locationId`,`capturedAt`);