ALTER TABLE "community_write_limits" ADD COLUMN "post_day" date;--> statement-breakpoint
ALTER TABLE "community_write_limits" ADD COLUMN "posts_on_day" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX "notifications_unread_idx" ON "notifications" USING btree ("user_id") WHERE "notifications"."read_at" is null;