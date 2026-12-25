CREATE TABLE "contribution_votes" (
	"contribution_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"contribution_version" integer NOT NULL,
	"agrees" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contribution_votes_contribution_id_user_id_pk" PRIMARY KEY("contribution_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "contribution_votes" ADD CONSTRAINT "contribution_votes_contribution_id_contributions_id_fk" FOREIGN KEY ("contribution_id") REFERENCES "public"."contributions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contribution_votes" ADD CONSTRAINT "contribution_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contribution_votes_user_idx" ON "contribution_votes" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "contributions_target_status_idx" ON "contributions" USING btree ("target_entity_id","status");