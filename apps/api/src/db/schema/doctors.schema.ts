import { sql } from "drizzle-orm"
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"

import { users } from "./auth.schema"
import {
  publicationStatusEnum,
  verificationStatusEnum,
  weekdayEnum,
} from "./enums"
import { healthcareFacilities } from "./facilities.schema"
import { informationSources, locations, upazilas } from "./geography.schema"
import { files } from "./storage.schema"

export const specialties = pgTable("specialties", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  name: text("name").notNull(),
  iconName: text("icon_name"),
  description: text("description"),
})

export const doctors = pgTable(
  "doctors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    fullName: text("full_name").notNull(),
    degrees: text("degrees").notNull(),
    bmdcRegistration: text("bmdc_registration"),
    workplace: text("workplace"),
    photoFileId: uuid("photo_file_id").references(() => files.id, {
      onDelete: "set null",
    }),
    imageAlt: text("image_alt"),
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
    isSample: boolean("is_sample").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("doctors_active_slug_uidx")
      .on(table.slug)
      .where(sql`${table.deletedAt} IS NULL`),
    uniqueIndex("doctors_active_bmdc_uidx")
      .on(table.bmdcRegistration)
      .where(
        sql`${table.deletedAt} IS NULL AND ${table.bmdcRegistration} IS NOT NULL`,
      ),
    index("doctors_pub_status_idx").on(
      table.publicationStatus,
      table.deletedAt,
    ),
  ],
)

export const doctorSpecialties = pgTable(
  "doctor_specialties",
  {
    doctorId: uuid("doctor_id")
      .notNull()
      .references(() => doctors.id, { onDelete: "cascade" }),
    specialtyId: uuid("specialty_id")
      .notNull()
      .references(() => specialties.id, { onDelete: "restrict" }),
  },
  (table) => [primaryKey({ columns: [table.doctorId, table.specialtyId] })],
)

export const doctorChambers = pgTable(
  "doctor_chambers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    doctorId: uuid("doctor_id")
      .notNull()
      .references(() => doctors.id, { onDelete: "cascade" }),
    facilityId: uuid("facility_id").references(() => healthcareFacilities.id, {
      onDelete: "set null",
    }),
    chamberName: text("chamber_name").notNull(),
    upazilaId: uuid("upazila_id")
      .notNull()
      .references(() => upazilas.id, { onDelete: "restrict" }),
    locationId: uuid("location_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    serialPhone: text("serial_phone"),
    visitFeeBdt: numeric("visit_fee_bdt", { precision: 12, scale: 2 }),
    isPrimary: boolean("is_primary").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    sourceId: uuid("source_id").references(() => informationSources.id, {
      onDelete: "restrict",
    }),
    verificationStatus: verificationStatusEnum("verification_status")
      .notNull()
      .default("PENDING"),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("doctor_chambers_doctor_active_idx").on(
      table.doctorId,
      table.isActive,
    ),
    index("doctor_chambers_upazila_idx").on(table.upazilaId),
    check(
      "doctor_chambers_fee_non_neg_chk",
      sql`${table.visitFeeBdt} IS NULL OR ${table.visitFeeBdt} >= 0`,
    ),
  ],
)

export const doctorChamberSlots = pgTable(
  "doctor_chamber_slots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chamberId: uuid("chamber_id")
      .notNull()
      .references(() => doctorChambers.id, { onDelete: "cascade" }),
    weekday: weekdayEnum("weekday").notNull(),
    startTimeDhaka: time("start_time_dhaka").notNull(),
    endTimeDhaka: time("end_time_dhaka").notNull(),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [
    index("doctor_chamber_slots_chamber_day_idx").on(
      table.chamberId,
      table.weekday,
    ),
    check(
      "doctor_chamber_slots_time_range_chk",
      sql`${table.endTimeDhaka} > ${table.startTimeDhaka}`,
    ),
  ],
)

export const doctorChamberExceptions = pgTable(
  "doctor_chamber_exceptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chamberId: uuid("chamber_id")
      .notNull()
      .references(() => doctorChambers.id, { onDelete: "cascade" }),
    exceptionDate: date("exception_date").notNull(),
    isClosed: boolean("is_closed").notNull().default(true),
    overrideStartTime: time("override_start_time"),
    overrideEndTime: time("override_end_time"),
    note: text("note"),
  },
  (table) => [
    uniqueIndex("doctor_chamber_exceptions_date_uidx").on(
      table.chamberId,
      table.exceptionDate,
    ),
    check(
      "doctor_chamber_exceptions_override_chk",
      sql`${table.isClosed} = true OR (${table.overrideStartTime} IS NOT NULL AND ${table.overrideEndTime} > ${table.overrideStartTime})`,
    ),
  ],
)
