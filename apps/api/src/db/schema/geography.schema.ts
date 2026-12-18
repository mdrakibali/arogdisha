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
  name: text("name").notNull(),
  district: text("district").notNull().default("ঠাকুরগাঁও"),
})

export const locations = pgTable("locations", {
  id: uuid("id").primaryKey().defaultRandom(),
  upazilaId: uuid("upazila_id")
    .notNull()
    .references(() => upazilas.id, { onDelete: "restrict" }),
  address: text("address").notNull(),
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
  name: text("name").notNull(),
  sourceType: sourceTypeEnum("source_type").notNull(),
  sourceUrl: text("source_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})
