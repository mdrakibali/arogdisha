import { sql } from "drizzle-orm"
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"

import { users } from "./auth.schema"
import {
  facilityTypeEnum,
  publicationStatusEnum,
  verificationStatusEnum,
} from "./enums"
import { informationSources, locations, upazilas } from "./geography.schema"
import { files } from "./storage.schema"

export const healthcareFacilities = pgTable(
  "healthcare_facilities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    facilityType: facilityTypeEnum("facility_type").notNull(),
    name: text("name").notNull(),
    upazilaId: uuid("upazila_id")
      .notNull()
      .references(() => upazilas.id, { onDelete: "restrict" }),
    locationId: uuid("location_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    phonePrimary: text("phone_primary"),
    phoneSecondary: text("phone_secondary"),
    email: text("email"),
    overview: text("overview"),
    openingHours: text("opening_hours"),
    photoFileId: uuid("photo_file_id").references(() => files.id, {
      onDelete: "set null",
    }),
    imageAlt: text("image_alt"),
    dghsCode: text("dghs_code"),
    licenseNo: text("license_no"),
    /** The one hospital that leads the public hospital pages. */
    isPrimary: boolean("is_primary").notNull().default(false),
    publicationStatus: publicationStatusEnum("publication_status")
      .notNull()
      .default("DRAFT"),
    verificationStatus: verificationStatusEnum("verification_status")
      .notNull()
      .default("PENDING"),
    sourceId: uuid("source_id").references(() => informationSources.id, {
      onDelete: "restrict",
    }),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
    version: integer("version").notNull().default(1),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    deletedBy: text("deleted_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("healthcare_facilities_id_type_uq").on(table.id, table.facilityType),
    uniqueIndex("healthcare_facilities_active_slug_uidx")
      .on(table.slug)
      .where(sql`${table.deletedAt} IS NULL`),
    index("healthcare_facilities_type_pub_idx").on(
      table.facilityType,
      table.publicationStatus,
      table.deletedAt,
    ),
    index("healthcare_facilities_upazila_idx").on(table.upazilaId),
    uniqueIndex("healthcare_facilities_primary_uidx")
      .on(table.isPrimary)
      .where(sql`${table.isPrimary} AND ${table.deletedAt} IS NULL`),
    check(
      "healthcare_facilities_primary_hospital_chk",
      sql`NOT ${table.isPrimary} OR ${table.facilityType} = 'hospital'`,
    ),
  ],
)

export const facilityServices = pgTable(
  "facility_services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    facilityId: uuid("facility_id")
      .notNull()
      .references(() => healthcareFacilities.id, { onDelete: "cascade" }),
    serviceKey: text("service_key").notNull(),
    label: text("label").notNull(),
  },
  (table) => [
    uniqueIndex("facility_services_fac_key_uidx").on(
      table.facilityId,
      table.serviceKey,
    ),
  ],
)
