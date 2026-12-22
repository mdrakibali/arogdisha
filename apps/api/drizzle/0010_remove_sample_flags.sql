-- Preserve legacy fixtures and their relationships while keeping them outside public reads.
UPDATE "ambulance_services"
SET "publication_status" = 'ARCHIVED', "deleted_at" = now()
WHERE "is_sample" AND "deleted_at" IS NULL;--> statement-breakpoint
UPDATE "doctors"
SET "publication_status" = 'ARCHIVED', "deleted_at" = now()
WHERE "is_sample" AND "deleted_at" IS NULL;--> statement-breakpoint
UPDATE "healthcare_facilities"
SET "publication_status" = 'ARCHIVED', "deleted_at" = now()
WHERE "is_sample" AND "deleted_at" IS NULL;--> statement-breakpoint
UPDATE "emergency_contacts"
SET "deleted_at" = now()
WHERE "is_sample" AND "deleted_at" IS NULL;--> statement-breakpoint
ALTER TABLE "ambulance_services" DROP COLUMN "is_sample";--> statement-breakpoint
ALTER TABLE "emergency_contacts" DROP COLUMN "is_sample";--> statement-breakpoint
ALTER TABLE "doctors" DROP COLUMN "is_sample";--> statement-breakpoint
ALTER TABLE "healthcare_facilities" DROP COLUMN "is_sample";
