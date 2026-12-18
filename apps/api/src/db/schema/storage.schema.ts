import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

import { users } from "./auth.schema"

export const files = pgTable("files", {
  id: uuid("id").primaryKey().defaultRandom(),
  uploadedByUserId: text("uploaded_by_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  objectKey: text("object_key").notNull().unique(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  purpose: text("purpose").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

