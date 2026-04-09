CREATE TABLE `location_frames` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`locationId` text(36) NOT NULL,
	`facilityId` text(36) NOT NULL,
	`key` text NOT NULL,
	`etag` text NOT NULL,
	`capturedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `location_frames_locationId_idx` ON `location_frames` (`locationId`);--> statement-breakpoint
CREATE INDEX `location_frames_locationId_capturedAt_idx` ON `location_frames` (`locationId`,`capturedAt`);