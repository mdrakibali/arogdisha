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

import { facilityTypeEnum } from "./enums"
import { healthcareFacilities } from "./facilities.schema"
import { informationSources } from "./geography.schema"

export const hospitalDepartments = pgTable(
  "hospital_departments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    facilityId: uuid("facility_id").notNull(),
    facilityType: facilityTypeEnum("facility_type")
      .notNull()
      .default("hospital"),
    nameBn: text("name_bn").notNull(),
    nameEn: text("name_en"),
    floorOrBuilding: text("floor_or_building"),
    opdHoursBn: text("opd_hours_bn"),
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
    serviceNameBn: text("service_name_bn").notNull(),
    feeBdt: numeric("fee_bdt", { precision: 12, scale: 2 }),
    counterLocationBn: text("counter_location_bn"),
    sourceId: uuid("source_id").references(() => informationSources.id, {
      onDelete: "restrict",
    }),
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

