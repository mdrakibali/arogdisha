ALTER TABLE "ambulance_services" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "emergency_contacts" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;