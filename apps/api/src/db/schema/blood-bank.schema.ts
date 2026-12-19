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

export const bloodBankServices = pgTable(
  "blood_bank_services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    facilityId: uuid("facility_id").notNull(),
    facilityType: facilityTypeEnum("facility_type")
      .notNull()
      .default("blood_bank"),
    serviceName: text("service_name").notNull(),
    serviceFeeBdt: numeric("service_fee_bdt", { precision: 12, scale: 2 }),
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
      name: "blood_bank_services_facility_fk",
    }).onDelete("cascade"),
    check(
      "blood_bank_services_type_chk",
      sql`${table.facilityType} = 'blood_bank'`,
    ),
    check(
      "blood_bank_services_fee_non_neg_chk",
      sql`${table.serviceFeeBdt} IS NULL OR ${table.serviceFeeBdt} >= 0`,
    ),
  ],
)
