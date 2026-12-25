import { sql } from "drizzle-orm"
import {
  check,
  foreignKey,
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
import {
  facilityTypeEnum,
  testCategoryEnum,
  verificationStatusEnum,
} from "./enums"
import { healthcareFacilities } from "./facilities.schema"
import { informationSources } from "./geography.schema"

export const medicalTests = pgTable(
  "medical_tests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    category: testCategoryEnum("category").notNull(),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    name: text("name").notNull(),
    shortName: text("short_name"),
    keywords: text("keywords").array(),
    /** National rate for government hospitals. Never a facility's own price. */
    governmentRateBdt: numeric("government_rate_bdt", {
      precision: 12,
      scale: 2,
    }),
    governmentRateSourceId: uuid("government_rate_source_id").references(
      () => informationSources.id,
      { onDelete: "restrict" },
    ),
  },
  (table) => [
    check(
      "medical_tests_government_rate_chk",
      sql`${table.governmentRateBdt} IS NULL OR (${table.governmentRateBdt} >= 0 AND ${table.governmentRateSourceId} IS NOT NULL)`,
    ),
  ],
)

export const testPrices = pgTable(
  "test_prices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    facilityId: uuid("facility_id").notNull(),
    facilityType: facilityTypeEnum("facility_type")
      .notNull()
      .default("clinic_diagnostic"),
    testId: uuid("test_id")
      .notNull()
      .references(() => medicalTests.id, { onDelete: "restrict" }),
    method: text("method"),
    priceBdt: numeric("price_bdt", { precision: 12, scale: 2 }),
    unit: text("unit"),
    verificationStatus: verificationStatusEnum("verification_status")
      .notNull()
      .default("PENDING"),
    sourceId: uuid("source_id").references(() => informationSources.id, {
      onDelete: "restrict",
    }),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
    version: integer("version").notNull().default(1),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    foreignKey({
      columns: [table.facilityId, table.facilityType],
      foreignColumns: [
        healthcareFacilities.id,
        healthcareFacilities.facilityType,
      ],
      name: "test_prices_facility_fk",
    }).onDelete("cascade"),
    check(
      "test_prices_facility_type_chk",
      sql`${table.facilityType} IN ('hospital', 'clinic_diagnostic')`,
    ),
    check(
      "test_prices_price_non_neg_chk",
      sql`${table.priceBdt} IS NULL OR ${table.priceBdt} >= 0`,
    ),
    uniqueIndex("test_prices_facility_test_uidx").on(
      table.facilityId,
      table.testId,
    ),
    index("test_prices_test_price_idx").on(table.testId, table.priceBdt),
  ],
)

export const testPriceHistory = pgTable(
  "test_price_history",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    testPriceId: uuid("test_price_id")
      .notNull()
      .references(() => testPrices.id, { onDelete: "restrict" }),
    previousPriceBdt: numeric("previous_price_bdt", {
      precision: 12,
      scale: 2,
    }),
    newPriceBdt: numeric("new_price_bdt", { precision: 12, scale: 2 }),
    sourceId: uuid("source_id").references(() => informationSources.id, {
      onDelete: "restrict",
    }),
    changedByUserId: text("changed_by_user_id").references(() => users.id, {
      onDelete: "restrict",
    }),
    recordedAt: timestamp("recorded_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("test_price_history_price_idx").on(
      table.testPriceId,
      table.recordedAt,
    ),
  ],
)
