CREATE TYPE "public"."account_status" AS ENUM('ACTIVE', 'SUSPENDED');--> statement-breakpoint
CREATE TYPE "public"."complaint_status" AS ENUM('PENDING', 'IN_REVIEW', 'RESOLVED', 'DISMISSED');--> statement-breakpoint
CREATE TYPE "public"."contribute_category" AS ENUM('doctor', 'clinic', 'blood_bank', 'pharmacy', 'ambulance', 'correction');--> statement-breakpoint
CREATE TYPE "public"."contribution_status" AS ENUM('DRAFT', 'PENDING', 'NEEDS_REVISION', 'APPROVED', 'REJECTED', 'WITHDRAWN');--> statement-breakpoint
CREATE TYPE "public"."facility_type" AS ENUM('hospital', 'clinic_diagnostic', 'blood_bank', 'pharmacy');--> statement-breakpoint
CREATE TYPE "public"."publication_status" AS ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED');--> statement-breakpoint
CREATE TYPE "public"."review_status" AS ENUM('PENDING', 'APPROVED', 'REJECTED');--> statement-breakpoint
CREATE TYPE "public"."review_target" AS ENUM('doctor', 'clinic_diagnostic', 'blood_bank');--> statement-breakpoint
CREATE TYPE "public"."source_type" AS ENUM('DGHS_REGISTRY', 'DGDA_MRP', 'PROVIDER_RATE_CARD', 'FIELD_VERIFICATION', 'OFFICIAL_WEBSITE');--> statement-breakpoint
CREATE TYPE "public"."test_category" AS ENUM('blood', 'imaging', 'other');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('USER', 'TRUSTED_CONTRIBUTOR', 'VERIFIER', 'MODERATOR', 'ADMIN');--> statement-breakpoint
CREATE TYPE "public"."verification_status" AS ENUM('PENDING', 'VERIFIED', 'NEEDS_REVERIFICATION', 'REJECTED');--> statement-breakpoint
CREATE TYPE "public"."weekday" AS ENUM('SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI');--> statement-breakpoint
CREATE TABLE "ambulance_services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"upazila_id" uuid NOT NULL,
	"location_id" uuid,
	"phone_primary" text,
	"phone_secondary" text,
	"vehicle_type" text,
	"coverage_area" text,
	"published_fare_bdt" numeric(12, 2),
	"publication_status" "publication_status" DEFAULT 'DRAFT' NOT NULL,
	"verification_status" "verification_status" DEFAULT 'PENDING' NOT NULL,
	"source_id" uuid,
	"last_verified_at" timestamp with time zone,
	"deleted_at" timestamp with time zone,
	"deleted_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ambulance_services_fare_non_neg_chk" CHECK ("ambulance_services"."published_fare_bdt" IS NULL OR "ambulance_services"."published_fare_bdt" >= 0)
);
--> statement-breakpoint
CREATE TABLE "audit_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_user_id" text,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "role_delegations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"delegated_role" "user_role" NOT NULL,
	"category_scope" text,
	"upazila_id" uuid,
	"granted_by_user_id" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"role" "user_role" DEFAULT 'USER' NOT NULL,
	"status" "account_status" DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blood_bank_services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"facility_id" uuid NOT NULL,
	"facility_type" "facility_type" DEFAULT 'blood_bank' NOT NULL,
	"service_name" text NOT NULL,
	"service_fee_bdt" numeric(12, 2),
	"source_id" uuid,
	"last_verified_at" timestamp with time zone,
	CONSTRAINT "blood_bank_services_type_chk" CHECK ("blood_bank_services"."facility_type" = 'blood_bank'),
	CONSTRAINT "blood_bank_services_fee_non_neg_chk" CHECK ("blood_bank_services"."service_fee_bdt" IS NULL OR "blood_bank_services"."service_fee_bdt" >= 0)
);
--> statement-breakpoint
CREATE TABLE "complaints" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reporter_user_id" text NOT NULL,
	"target_type" text NOT NULL,
	"target_id" uuid,
	"category" text NOT NULL,
	"details" text NOT NULL,
	"status" "complaint_status" DEFAULT 'PENDING' NOT NULL,
	"assigned_moderator_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "contributions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"submitted_by_user_id" text NOT NULL,
	"category" "contribute_category" NOT NULL,
	"target_entity_type" text,
	"target_entity_id" uuid,
	"status" "contribution_status" DEFAULT 'PENDING' NOT NULL,
	"source_note" text,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "emergency_contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"upazila_id" uuid,
	"title" text NOT NULL,
	"phone" text NOT NULL,
	"category" text NOT NULL,
	"is_24_7" boolean DEFAULT true NOT NULL,
	"source_id" uuid,
	"last_verified_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"author_user_id" text NOT NULL,
	"target_type" "review_target" NOT NULL,
	"target_id" uuid NOT NULL,
	"rating" smallint NOT NULL,
	"visit_context" text,
	"comment" text NOT NULL,
	"redacted_comment" text,
	"status" "review_status" DEFAULT 'PENDING' NOT NULL,
	"deleted_at" timestamp with time zone,
	"deleted_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_at" timestamp with time zone,
	CONSTRAINT "reviews_rating_range_chk" CHECK ("reviews"."rating" BETWEEN 1 AND 5)
);
--> statement-breakpoint
CREATE TABLE "staged_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contribution_id" uuid NOT NULL,
	"base_version" integer DEFAULT 1 NOT NULL,
	"proposed_payload" jsonb NOT NULL,
	"diff_summary" jsonb,
	"applied_at" timestamp with time zone,
	CONSTRAINT "staged_revisions_contribution_id_unique" UNIQUE("contribution_id")
);
--> statement-breakpoint
CREATE TABLE "medical_tests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"category" "test_category" NOT NULL,
	"name" text NOT NULL,
	"short_name" text,
	"keywords" text[],
	CONSTRAINT "medical_tests_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "test_price_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"test_price_id" uuid NOT NULL,
	"previous_price_bdt" numeric(12, 2),
	"new_price_bdt" numeric(12, 2),
	"source_id" uuid,
	"changed_by_user_id" text,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "test_prices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"facility_id" uuid NOT NULL,
	"facility_type" "facility_type" DEFAULT 'clinic_diagnostic' NOT NULL,
	"test_id" uuid NOT NULL,
	"method" text,
	"price_bdt" numeric(12, 2),
	"unit" text,
	"verification_status" "verification_status" DEFAULT 'PENDING' NOT NULL,
	"source_id" uuid,
	"last_verified_at" timestamp with time zone,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "test_prices_facility_type_chk" CHECK ("test_prices"."facility_type" IN ('hospital', 'clinic_diagnostic')),
	CONSTRAINT "test_prices_price_non_neg_chk" CHECK ("test_prices"."price_bdt" IS NULL OR "test_prices"."price_bdt" >= 0)
);
--> statement-breakpoint
CREATE TABLE "doctor_chamber_exceptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chamber_id" uuid NOT NULL,
	"exception_date" date NOT NULL,
	"is_closed" boolean DEFAULT true NOT NULL,
	"override_start_time" time,
	"override_end_time" time,
	"note" text,
	CONSTRAINT "doctor_chamber_exceptions_override_chk" CHECK ("doctor_chamber_exceptions"."is_closed" = true OR ("doctor_chamber_exceptions"."override_start_time" IS NOT NULL AND "doctor_chamber_exceptions"."override_end_time" > "doctor_chamber_exceptions"."override_start_time"))
);
--> statement-breakpoint
CREATE TABLE "doctor_chamber_slots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chamber_id" uuid NOT NULL,
	"weekday" "weekday" NOT NULL,
	"start_time_dhaka" time NOT NULL,
	"end_time_dhaka" time NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "doctor_chamber_slots_time_range_chk" CHECK ("doctor_chamber_slots"."end_time_dhaka" > "doctor_chamber_slots"."start_time_dhaka")
);
--> statement-breakpoint
CREATE TABLE "doctor_chambers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"facility_id" uuid,
	"chamber_name" text NOT NULL,
	"upazila_id" uuid NOT NULL,
	"location_id" uuid,
	"serial_phone" text,
	"visit_fee_bdt" numeric(12, 2),
	"is_primary" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"source_id" uuid,
	"last_verified_at" timestamp with time zone,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "doctor_chambers_fee_non_neg_chk" CHECK ("doctor_chambers"."visit_fee_bdt" IS NULL OR "doctor_chambers"."visit_fee_bdt" >= 0)
);
--> statement-breakpoint
CREATE TABLE "doctor_specialties" (
	"doctor_id" uuid NOT NULL,
	"specialty_id" uuid NOT NULL,
	CONSTRAINT "doctor_specialties_doctor_id_specialty_id_pk" PRIMARY KEY("doctor_id","specialty_id")
);
--> statement-breakpoint
CREATE TABLE "doctors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"full_name" text NOT NULL,
	"degrees" text NOT NULL,
	"bmdc_registration" text,
	"workplace" text,
	"photo_file_id" uuid,
	"image_alt" text,
	"publication_status" "publication_status" DEFAULT 'DRAFT' NOT NULL,
	"verification_status" "verification_status" DEFAULT 'PENDING' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"deleted_at" timestamp with time zone,
	"deleted_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "specialties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "specialties_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "facility_services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"facility_id" uuid NOT NULL,
	"service_key" text NOT NULL,
	"label" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "healthcare_facilities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"facility_type" "facility_type" NOT NULL,
	"name" text NOT NULL,
	"upazila_id" uuid NOT NULL,
	"location_id" uuid,
	"phone_primary" text,
	"phone_secondary" text,
	"email" text,
	"overview" text,
	"opening_hours" text,
	"photo_file_id" uuid,
	"image_alt" text,
	"dghs_code" text,
	"license_no" text,
	"publication_status" "publication_status" DEFAULT 'DRAFT' NOT NULL,
	"verification_status" "verification_status" DEFAULT 'PENDING' NOT NULL,
	"source_id" uuid,
	"last_verified_at" timestamp with time zone,
	"is_sample" boolean DEFAULT false NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"deleted_at" timestamp with time zone,
	"deleted_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "healthcare_facilities_id_type_uq" UNIQUE("id","facility_type")
);
--> statement-breakpoint
CREATE TABLE "information_sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"source_type" "source_type" NOT NULL,
	"source_url" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "locations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"upazila_id" uuid NOT NULL,
	"address" text NOT NULL,
	"latitude" numeric(9, 6),
	"longitude" numeric(9, 6),
	"google_maps_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "upazilas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"district" text DEFAULT 'ঠাকুরগাঁও' NOT NULL,
	CONSTRAINT "upazilas_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "hospital_departments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"facility_id" uuid NOT NULL,
	"facility_type" "facility_type" DEFAULT 'hospital' NOT NULL,
	"name" text NOT NULL,
	"floor_or_building" text,
	"opd_hours" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "hospital_departments_type_chk" CHECK ("hospital_departments"."facility_type" = 'hospital')
);
--> statement-breakpoint
CREATE TABLE "hospital_fees" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"facility_id" uuid NOT NULL,
	"facility_type" "facility_type" DEFAULT 'hospital' NOT NULL,
	"service_name" text NOT NULL,
	"fee_bdt" numeric(12, 2),
	"counter_location" text,
	"source_id" uuid,
	"last_verified_at" timestamp with time zone,
	CONSTRAINT "hospital_fees_type_chk" CHECK ("hospital_fees"."facility_type" = 'hospital'),
	CONSTRAINT "hospital_fees_non_negative_chk" CHECK ("hospital_fees"."fee_bdt" IS NULL OR "hospital_fees"."fee_bdt" >= 0)
);
--> statement-breakpoint
CREATE TABLE "hospital_visitor_steps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"facility_id" uuid NOT NULL,
	"facility_type" "facility_type" DEFAULT 'hospital' NOT NULL,
	"step_number" integer NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "hospital_visitor_steps_type_chk" CHECK ("hospital_visitor_steps"."facility_type" = 'hospital')
);
--> statement-breakpoint
CREATE TABLE "moderation_decisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" uuid NOT NULL,
	"moderator_user_id" text NOT NULL,
	"decision" text NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"uploaded_by_user_id" text NOT NULL,
	"object_key" text NOT NULL,
	"original_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"purpose" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "files_object_key_unique" UNIQUE("object_key")
);
--> statement-breakpoint
ALTER TABLE "ambulance_services" ADD CONSTRAINT "ambulance_services_upazila_id_upazilas_id_fk" FOREIGN KEY ("upazila_id") REFERENCES "public"."upazilas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ambulance_services" ADD CONSTRAINT "ambulance_services_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ambulance_services" ADD CONSTRAINT "ambulance_services_source_id_information_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."information_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ambulance_services" ADD CONSTRAINT "ambulance_services_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_delegations" ADD CONSTRAINT "role_delegations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_delegations" ADD CONSTRAINT "role_delegations_upazila_id_upazilas_id_fk" FOREIGN KEY ("upazila_id") REFERENCES "public"."upazilas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_delegations" ADD CONSTRAINT "role_delegations_granted_by_user_id_users_id_fk" FOREIGN KEY ("granted_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blood_bank_services" ADD CONSTRAINT "blood_bank_services_source_id_information_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."information_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blood_bank_services" ADD CONSTRAINT "blood_bank_services_facility_fk" FOREIGN KEY ("facility_id","facility_type") REFERENCES "public"."healthcare_facilities"("id","facility_type") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "complaints" ADD CONSTRAINT "complaints_reporter_user_id_users_id_fk" FOREIGN KEY ("reporter_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "complaints" ADD CONSTRAINT "complaints_assigned_moderator_id_users_id_fk" FOREIGN KEY ("assigned_moderator_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contributions" ADD CONSTRAINT "contributions_submitted_by_user_id_users_id_fk" FOREIGN KEY ("submitted_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emergency_contacts" ADD CONSTRAINT "emergency_contacts_upazila_id_upazilas_id_fk" FOREIGN KEY ("upazila_id") REFERENCES "public"."upazilas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emergency_contacts" ADD CONSTRAINT "emergency_contacts_source_id_information_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."information_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_author_user_id_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staged_revisions" ADD CONSTRAINT "staged_revisions_contribution_id_contributions_id_fk" FOREIGN KEY ("contribution_id") REFERENCES "public"."contributions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_price_history" ADD CONSTRAINT "test_price_history_test_price_id_test_prices_id_fk" FOREIGN KEY ("test_price_id") REFERENCES "public"."test_prices"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_price_history" ADD CONSTRAINT "test_price_history_source_id_information_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."information_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_price_history" ADD CONSTRAINT "test_price_history_changed_by_user_id_users_id_fk" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_prices" ADD CONSTRAINT "test_prices_test_id_medical_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."medical_tests"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_prices" ADD CONSTRAINT "test_prices_source_id_information_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."information_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_prices" ADD CONSTRAINT "test_prices_facility_fk" FOREIGN KEY ("facility_id","facility_type") REFERENCES "public"."healthcare_facilities"("id","facility_type") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_chamber_exceptions" ADD CONSTRAINT "doctor_chamber_exceptions_chamber_id_doctor_chambers_id_fk" FOREIGN KEY ("chamber_id") REFERENCES "public"."doctor_chambers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_chamber_slots" ADD CONSTRAINT "doctor_chamber_slots_chamber_id_doctor_chambers_id_fk" FOREIGN KEY ("chamber_id") REFERENCES "public"."doctor_chambers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_chambers" ADD CONSTRAINT "doctor_chambers_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_chambers" ADD CONSTRAINT "doctor_chambers_facility_id_healthcare_facilities_id_fk" FOREIGN KEY ("facility_id") REFERENCES "public"."healthcare_facilities"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_chambers" ADD CONSTRAINT "doctor_chambers_upazila_id_upazilas_id_fk" FOREIGN KEY ("upazila_id") REFERENCES "public"."upazilas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_chambers" ADD CONSTRAINT "doctor_chambers_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_chambers" ADD CONSTRAINT "doctor_chambers_source_id_information_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."information_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_specialties" ADD CONSTRAINT "doctor_specialties_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_specialties" ADD CONSTRAINT "doctor_specialties_specialty_id_specialties_id_fk" FOREIGN KEY ("specialty_id") REFERENCES "public"."specialties"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_photo_file_id_files_id_fk" FOREIGN KEY ("photo_file_id") REFERENCES "public"."files"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "facility_services" ADD CONSTRAINT "facility_services_facility_id_healthcare_facilities_id_fk" FOREIGN KEY ("facility_id") REFERENCES "public"."healthcare_facilities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "healthcare_facilities" ADD CONSTRAINT "healthcare_facilities_upazila_id_upazilas_id_fk" FOREIGN KEY ("upazila_id") REFERENCES "public"."upazilas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "healthcare_facilities" ADD CONSTRAINT "healthcare_facilities_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "healthcare_facilities" ADD CONSTRAINT "healthcare_facilities_photo_file_id_files_id_fk" FOREIGN KEY ("photo_file_id") REFERENCES "public"."files"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "healthcare_facilities" ADD CONSTRAINT "healthcare_facilities_source_id_information_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."information_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "healthcare_facilities" ADD CONSTRAINT "healthcare_facilities_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "locations" ADD CONSTRAINT "locations_upazila_id_upazilas_id_fk" FOREIGN KEY ("upazila_id") REFERENCES "public"."upazilas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hospital_departments" ADD CONSTRAINT "hospital_departments_facility_fk" FOREIGN KEY ("facility_id","facility_type") REFERENCES "public"."healthcare_facilities"("id","facility_type") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hospital_fees" ADD CONSTRAINT "hospital_fees_source_id_information_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."information_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hospital_fees" ADD CONSTRAINT "hospital_fees_facility_fk" FOREIGN KEY ("facility_id","facility_type") REFERENCES "public"."healthcare_facilities"("id","facility_type") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hospital_visitor_steps" ADD CONSTRAINT "hospital_visitor_steps_facility_fk" FOREIGN KEY ("facility_id","facility_type") REFERENCES "public"."healthcare_facilities"("id","facility_type") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moderation_decisions" ADD CONSTRAINT "moderation_decisions_moderator_user_id_users_id_fk" FOREIGN KEY ("moderator_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "files" ADD CONSTRAINT "files_uploaded_by_user_id_users_id_fk" FOREIGN KEY ("uploaded_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ambulance_services_active_slug_uidx" ON "ambulance_services" USING btree ("slug") WHERE "ambulance_services"."deleted_at" IS NULL;--> statement-breakpoint
CREATE INDEX "ambulance_services_pub_upazila_idx" ON "ambulance_services" USING btree ("publication_status","upazila_id","deleted_at");--> statement-breakpoint
CREATE INDEX "audit_events_entity_idx" ON "audit_events" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "audit_events_created_at_idx" ON "audit_events" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "accounts_provider_account_uidx" ON "accounts" USING btree ("provider_id","account_id");--> statement-breakpoint
CREATE INDEX "accounts_user_id_idx" ON "accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "role_delegations_user_active_idx" ON "role_delegations" USING btree ("user_id","is_active");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verifications_identifier_idx" ON "verifications" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "complaints_status_mod_idx" ON "complaints" USING btree ("status","assigned_moderator_id");--> statement-breakpoint
CREATE INDEX "contributions_user_status_idx" ON "contributions" USING btree ("submitted_by_user_id","status");--> statement-breakpoint
CREATE INDEX "contributions_status_idx" ON "contributions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "reviews_target_status_idx" ON "reviews" USING btree ("target_type","target_id","status","deleted_at");--> statement-breakpoint
CREATE INDEX "test_price_history_price_idx" ON "test_price_history" USING btree ("test_price_id","recorded_at");--> statement-breakpoint
CREATE UNIQUE INDEX "test_prices_facility_test_uidx" ON "test_prices" USING btree ("facility_id","test_id");--> statement-breakpoint
CREATE INDEX "test_prices_test_price_idx" ON "test_prices" USING btree ("test_id","price_bdt");--> statement-breakpoint
CREATE UNIQUE INDEX "doctor_chamber_exceptions_date_uidx" ON "doctor_chamber_exceptions" USING btree ("chamber_id","exception_date");--> statement-breakpoint
CREATE INDEX "doctor_chamber_slots_chamber_day_idx" ON "doctor_chamber_slots" USING btree ("chamber_id","weekday");--> statement-breakpoint
CREATE INDEX "doctor_chambers_doctor_active_idx" ON "doctor_chambers" USING btree ("doctor_id","is_active");--> statement-breakpoint
CREATE INDEX "doctor_chambers_upazila_idx" ON "doctor_chambers" USING btree ("upazila_id");--> statement-breakpoint
CREATE UNIQUE INDEX "doctors_active_slug_uidx" ON "doctors" USING btree ("slug") WHERE "doctors"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "doctors_active_bmdc_uidx" ON "doctors" USING btree ("bmdc_registration") WHERE "doctors"."deleted_at" IS NULL AND "doctors"."bmdc_registration" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "doctors_pub_status_idx" ON "doctors" USING btree ("publication_status","deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "facility_services_fac_key_uidx" ON "facility_services" USING btree ("facility_id","service_key");--> statement-breakpoint
CREATE UNIQUE INDEX "healthcare_facilities_active_slug_uidx" ON "healthcare_facilities" USING btree ("slug") WHERE "healthcare_facilities"."deleted_at" IS NULL;--> statement-breakpoint
CREATE INDEX "healthcare_facilities_type_pub_idx" ON "healthcare_facilities" USING btree ("facility_type","publication_status","deleted_at");--> statement-breakpoint
CREATE INDEX "healthcare_facilities_upazila_idx" ON "healthcare_facilities" USING btree ("upazila_id");--> statement-breakpoint
CREATE INDEX "moderation_decisions_entity_idx" ON "moderation_decisions" USING btree ("entity_type","entity_id");