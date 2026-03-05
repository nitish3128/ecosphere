CREATE TABLE `articles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`content` longtext,
	`excerpt` text,
	`author` varchar(255),
	`category` varchar(100),
	`tags` json,
	`featuredImageUrl` text,
	`videoUrl` text,
	`isPublished` boolean DEFAULT false,
	`views` int DEFAULT 0,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `articles_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `biodiversityHotspots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` longtext,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`speciesDiversity` int,
	`endemicSpecies` int,
	`protectionStatus` varchar(100),
	`area` decimal(15,2),
	`imageUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `biodiversityHotspots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bookmarks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`speciesId` int,
	`observationId` int,
	`articleId` int,
	`bookmarkType` enum('species','observation','article','location') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `bookmarks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `citizenScienceProjects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` longtext,
	`imageUrl` text,
	`objective` text,
	`status` enum('active','completed','paused') DEFAULT 'active',
	`participantCount` int DEFAULT 0,
	`targetParticipants` int,
	`startDate` timestamp,
	`endDate` timestamp,
	`dataType` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `citizenScienceProjects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `climateData` (
	`id` int AUTO_INCREMENT NOT NULL,
	`location` varchar(255) NOT NULL,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`temperature` decimal(5,2),
	`humidity` decimal(5,2),
	`windSpeed` decimal(5,2),
	`pressure` decimal(7,2),
	`precipitation` decimal(5,2),
	`weatherCondition` varchar(100),
	`weatherIcon` varchar(50),
	`uvIndex` decimal(3,1),
	`visibility` decimal(5,2),
	`feelsLike` decimal(5,2),
	`dataSource` varchar(50) DEFAULT 'accuweather',
	`recordedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `climateData_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `comments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`observationId` int,
	`articleId` int,
	`parentCommentId` int,
	`content` text NOT NULL,
	`likes` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `environmentalImpact` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`carbonFootprint` decimal(10,2),
	`waterUsage` decimal(10,2),
	`ecologicalFootprint` decimal(10,2),
	`energyUsage` decimal(10,2),
	`wasteGenerated` decimal(10,2),
	`activityType` varchar(100),
	`activityDetails` json,
	`recordedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `environmentalImpact_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `favoriteLocations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`description` text,
	`imageUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `favoriteLocations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `follows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`followerId` int NOT NULL,
	`followingId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `follows_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('weather_alert','endangered_species','observation_verified','project_update','community_mention','conservation_action') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text,
	`data` json,
	`isRead` boolean DEFAULT false,
	`actionUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `observations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`speciesId` int,
	`title` varchar(255) NOT NULL,
	`description` longtext,
	`imageUrls` json,
	`audioUrl` text,
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`location` varchar(255),
	`observationDate` timestamp,
	`confidence` decimal(3,2),
	`isVerified` boolean DEFAULT false,
	`verifiedBy` int,
	`likes` int DEFAULT 0,
	`shares` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `observations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projectParticipations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`projectId` int NOT NULL,
	`contributionCount` int DEFAULT 0,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `projectParticipations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `species` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commonName` varchar(255) NOT NULL,
	`scientificName` varchar(255) NOT NULL,
	`kingdom` varchar(100),
	`phylum` varchar(100),
	`class` varchar(100),
	`order` varchar(100),
	`family` varchar(100),
	`genus` varchar(100),
	`speciesRank` varchar(100),
	`conservationStatus` enum('extinct','extinct_in_wild','critically_endangered','endangered','vulnerable','near_threatened','least_concern','data_deficient') DEFAULT 'data_deficient',
	`description` longtext,
	`habitat` longtext,
	`diet` text,
	`lifespan` varchar(100),
	`predators` text,
	`characteristics` json,
	`nativeRegions` json,
	`imageUrl` text,
	`thumbnailUrl` text,
	`iucnRedListUrl` text,
	`type` enum('animal','plant','bird','insect','amphibian','reptile','fish','other') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `species_id` PRIMARY KEY(`id`),
	CONSTRAINT `species_scientificName_unique` UNIQUE(`scientificName`)
);
--> statement-breakpoint
CREATE TABLE `weatherAlerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`location` varchar(255) NOT NULL,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`alertType` varchar(100) NOT NULL,
	`severity` enum('low','moderate','high','extreme') NOT NULL,
	`description` text,
	`startTime` timestamp,
	`endTime` timestamp,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `weatherAlerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','moderator') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `bio` text;--> statement-breakpoint
ALTER TABLE `users` ADD `avatarUrl` text;--> statement-breakpoint
ALTER TABLE `users` ADD `location` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `totalObservations` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `users` ADD `reputation` int DEFAULT 0;