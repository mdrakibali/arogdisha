import { sql } from "drizzle-orm"
import {
  check,
  foreignKey,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

import { facilityTypeEnum, verificationStatusEnum } from "./enums"
import { healthcareFacilities } from "./facilities.schema"
import { informationSources } from "./geography.schema"
import { files } from "./storage.schema"

export const hospitalDepartments = pgTable(
  "hospital_departments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    facilityId: uuid("facility_id").notNull(),
    facilityType: facilityTypeEnum("facility_type")
      .notNull()
      .default("hospital"),
    name: text("name").notNull(),
    floorOrBuilding: text("floor_or_building"),
    opdHours: text("opd_hours"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    foreignKey({
      columns: [table.facilityId, table.facilityType],
      foreignColumns: [
        healthcareFacilities.id,
        healthcareFacilities.facilityType,
      ],
      name: "hospital_departments_facility_fk",
    }).onDelete("cascade"),
    check(
      "hospital_departments_type_chk",
      sql`${table.facilityType} = 'hospital'`,
    ),
  ],
)

export const hospitalFees = pgTable(
  "hospital_fees",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    facilityId: uuid("facility_id").notNull(),
    facilityType: facilityTypeEnum("facility_type")
      .notNull()
      .default("hospital"),
    serviceName: text("service_name").notNull(),
    feeBdt: numeric("fee_bdt", { precision: 12, scale: 2 }),
    counterLocation: text("counter_location"),
    sourceId: uuid("source_id").references(() => informationSources.id, {
      onDelete: "restrict",
    }),
    verificationStatus: verificationStatusEnum("verification_status")
      .notNull()
      .default("PENDING"),
    version: integer("version").notNull().default(1),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
  },
  (table) => [
    foreignKey({
      columns: [table.facilityId, table.facilityType],
      foreignColumns: [
        healthcareFacilities.id,
        healthcareFacilities.facilityType,
      ],
      name: "hospital_fees_facility_fk",
    }).onDelete("cascade"),
    check("hospital_fees_type_chk", sql`${table.facilityType} = 'hospital'`),
    check(
      "hospital_fees_non_negative_chk",
      sql`${table.feeBdt} IS NULL OR ${table.feeBdt} >= 0`,
    ),
  ],
)

export const hospitalVisitorSteps = pgTable(
  "hospital_visitor_steps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    facilityId: uuid("facility_id").notNull(),
    facilityType: facilityTypeEnum("facility_type")
      .notNull()
      .default("hospital"),
    stepNumber: integer("step_number").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    photoFileId: uuid("photo_file_id").references(() => files.id, {
      onDelete: "set null",
    }),
    imageAlt: text("image_alt"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    foreignKey({
      columns: [table.facilityId, table.facilityType],
      foreignColumns: [
        healthcareFacilities.id,
        healthcareFacilities.facilityType,
      ],
      name: "hospital_visitor_steps_facility_fk",
    }).onDelete("cascade"),
    check(
      "hospital_visitor_steps_type_chk",
      sql`${table.facilityType} = 'hospital'`,
    ),
  ],
)
