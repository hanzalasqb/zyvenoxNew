ALTER TABLE `agency_settings` ADD `pricing_currency` varchar(3) DEFAULT 'USD' NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_primary_capability` varchar(128) DEFAULT 'Full-stack platform' NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_engagement_shape` varchar(128) DEFAULT 'Growth build' NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_architecture_complexity` varchar(128) DEFAULT 'Multi-system' NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_integrations` int DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_zero_trust` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_ai_acceleration` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_range_min` int DEFAULT 83000 NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_range_max` int DEFAULT 135000 NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_timeline` varchar(64) DEFAULT '16 – 20 weeks' NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_model` varchar(128) DEFAULT 'Senior pod' NOT NULL;--> statement-breakpoint
ALTER TABLE `agency_settings` ADD `estimate_note` text DEFAULT ('Use this as a conversation starter, not a quote. We will sharpen it after discovery.') NOT NULL;