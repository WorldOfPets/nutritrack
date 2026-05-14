CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`yandex_uid` text NOT NULL,
	`email` text,
	`name` text,
	`avatar_url` text,
	`gender` text,
	`weight_kg` real,
	`height_cm` real,
	`birth_year` integer,
	`activity_factor` real DEFAULT 1.2,
	`deficit_percent` integer DEFAULT 15,
	`privacy_setting` text DEFAULT 'public',
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_yandex_uid_unique` ON `users` (`yandex_uid`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_users_yandex_uid` ON `users` (`yandex_uid`);--> statement-breakpoint
CREATE INDEX `idx_users_email` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `food_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`log_date` text NOT NULL,
	`food_name` text NOT NULL,
	`weight_g` real NOT NULL,
	`kcal` real NOT NULL,
	`protein_g` real NOT NULL,
	`carbs_g` real NOT NULL,
	`fat_g` real NOT NULL,
	`image_hash` text,
	`source` text DEFAULT 'manual',
	`created_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_food_logs_user_date` ON `food_logs` (`user_id`,`log_date`);--> statement-breakpoint
CREATE TABLE `friends` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`requester_id` integer NOT NULL,
	`target_id` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`requester_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`target_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_friends_requester_target` ON `friends` (`requester_id`,`target_id`);--> statement-breakpoint
CREATE TABLE `analysis_cache` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`image_hash` text NOT NULL,
	`result_json` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `analysis_cache_image_hash_unique` ON `analysis_cache` (`image_hash`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_analysis_cache_hash` ON `analysis_cache` (`image_hash`);