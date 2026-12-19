ALTER TABLE "blood_bank_services" ADD COLUMN "verification_status" "verification_status" DEFAULT 'PENDING' NOT NULL;--> statement-breakpoint
ALTER TABLE "blood_bank_services" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "doctor_chambers" ADD COLUMN "verification_status" "verification_status" DEFAULT 'PENDING' NOT NULL;--> statement-breakpoint
ALTER TABLE "doctors" ADD COLUMN "source_id" uuid;--> statement-breakpoint
ALTER TABLE "doctors" ADD COLUMN "last_verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "hospital_fees" ADD COLUMN "verification_status" "verification_status" DEFAULT 'PENDING' NOT NULL;--> statement-breakpoint
ALTER TABLE "hospital_fees" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_source_id_information_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."information_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
UPDATE "doctor_chambers" SET "verification_status" = 'VERIFIED' WHERE "last_verified_at" IS NOT NULL AND "source_id" IS NOT NULL;--> statement-breakpoint
UPDATE "hospital_fees" SET "verification_status" = 'VERIFIED' WHERE "last_verified_at" IS NOT NULL AND "source_id" IS NOT NULL;--> statement-breakpoint
UPDATE "blood_bank_services" SET "verification_status" = 'VERIFIED' WHERE "last_verified_at" IS NOT NULL AND "source_id" IS NOT NULL;
