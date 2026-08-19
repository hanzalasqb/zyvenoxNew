CREATE TABLE `visitor_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`visitor_id` varchar(96) NOT NULL,
	`path` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `visitor_events_id` PRIMARY KEY(`id`)
);
