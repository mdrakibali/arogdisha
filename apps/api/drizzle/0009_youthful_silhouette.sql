ALTER TABLE "medical_tests" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "test_prices" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "specialties" ADD COLUMN "archived_at" timestamp with time zone;