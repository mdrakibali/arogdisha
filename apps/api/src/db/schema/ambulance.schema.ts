import { sql } from "drizzle-orm"
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"

import { users } from "./auth.schema"
import { publicationStatusEnum, verificationStatusEnum } from "./enums"
import { informationSources, locations, upazilas } from "./geography.schema"

export const ambulanceServices = pgTable(
  "ambulance_services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    upazilaId: uuid("upazila_id")
      .notNull()
      .references(() => upazilas.id, { onDelete: "restrict" }),
    locationId: uuid("location_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    phonePrimary: text("phone_primary"),
    phoneSecondary: text("phone_secondary"),
    vehicleType: text("vehicle_type"),
    coverageArea: text("coverage_area"),
    publishedFareBdt: numeric("published_fare_bdt", {
      precision: 12,
      scale: 2,
    }),
    publicationStatus: publicationStatusEnum("publication_status")
      .notNull()
      .default("DRAFT"),
    verificationStatus: verificationStatusEnum("verification_status")
      .notNull()
      .default("PENDING"),
    sourceId: uuid("source_id").references(() => informationSources.id, {
      onDelete: "restrict",
    }),
    version: integer("version").notNull().default(1),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    deletedBy: text("deleted_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    isSample: boolean("is_sample").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("ambulance_services_active_slug_uidx")
      .on(table.slug)
      .where(sql`${table.deletedAt} IS NULL`),
    index("ambulance_services_pub_upazila_idx").on(
      table.publicationStatus,
      table.upazilaId,
      table.deletedAt,
    ),
    check(
      "ambulance_services_fare_non_neg_chk",
      sql`${table.publishedFareBdt} IS NULL OR ${table.publishedFareBdt} >= 0`,
    ),
  ],
)
