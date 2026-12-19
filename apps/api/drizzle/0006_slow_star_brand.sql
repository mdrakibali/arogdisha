ALTER TABLE "emergency_contacts" ADD COLUMN "verification_status" "verification_status" DEFAULT 'PENDING' NOT NULL;--> statement-breakpoint
ALTER TABLE "emergency_contacts" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
UPDATE "emergency_contacts" SET "verification_status" = 'VERIFIED' WHERE "last_verified_at" IS NOT NULL AND "source_id" IS NOT NULL;
