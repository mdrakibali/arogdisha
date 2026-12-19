ALTER TABLE "ambulance_services" ADD COLUMN "is_sample" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "emergency_contacts" ADD COLUMN "is_sample" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "doctors" ADD COLUMN "is_sample" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "doctors" SET "is_sample" = true WHERE "slug" = 'sample-doctor-1' AND "full_name" = 'ডা. নমুনা চিকিৎসক (টেস্ট ফিক্সচার)';--> statement-breakpoint
UPDATE "ambulance_services" SET "is_sample" = true WHERE "slug" IN ('sample-ambulance-sadar', 'sample-ambulance-pirganj', 'sample-draft-ambulance');--> statement-breakpoint
UPDATE "emergency_contacts" SET "is_sample" = true WHERE "title" = 'নমুনা সদর ফায়ার সার্ভিস' AND "phone" = '01700-000014' AND "category" = 'fire_service';
