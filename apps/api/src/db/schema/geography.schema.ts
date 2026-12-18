import {
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

import { sourceTypeEnum } from "./enums"

export const upazilas = pgTable("upazilas", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  nameBn: text("name_bn").notNull(),
  nameEn: text("name_en").notNull(),
  districtEn: text("district_en").notNull().default("Thakurgaon"),
})

export const locations = pgTable("locations", {
  id: uuid("id").primaryKey().defaultRandom(),
  upazilaId: uuid("upazila_id")
    .notNull()
    .references(() => upazilas.id, { onDelete: "restrict" }),
  addressBn: text("address_bn").notNull(),
  addressEn: text("address_en"),
  latitude: numeric("latitude", { precision: 9, scale: 6 }),
  longitude: numeric("longitude", { precision: 9, scale: 6 }),
  googleMapsUrl: text("google_maps_url"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const informationSources = pgTable("information_sources", {
  id: uuid("id").primaryKey().defaultRandom(),
  nameBn: text("name_bn").notNull(),
  nameEn: text("name_en").notNull(),
  sourceType: sourceTypeEnum("source_type").notNull(),
  sourceUrl: text("source_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

