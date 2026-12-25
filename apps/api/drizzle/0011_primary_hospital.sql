ALTER TABLE "healthcare_facilities" ADD COLUMN "is_primary" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "healthcare_facilities_primary_uidx" ON "healthcare_facilities" USING btree ("is_primary") WHERE "healthcare_facilities"."is_primary" AND "healthcare_facilities"."deleted_at" IS NULL;--> statement-breakpoint
ALTER TABLE "healthcare_facilities" ADD CONSTRAINT "healthcare_facilities_primary_hospital_chk" CHECK (NOT "healthcare_facilities"."is_primary" OR "healthcare_facilities"."facility_type" = 'hospital');--> statement-breakpoint
-- The 250-bed general hospital is the main focus of the directory.
UPDATE "healthcare_facilities"
SET "is_primary" = true
WHERE "slug" = 'thakurgaon-250-bed-general-hospital' AND "facility_type" = 'hospital' AND "deleted_at" IS NULL;
