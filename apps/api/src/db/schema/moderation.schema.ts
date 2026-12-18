import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

import { users } from "./auth.schema"

export const moderationDecisions = pgTable(
  "moderation_decisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    moderatorUserId: text("moderator_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    decision: text("decision").notNull(),
    reason: text("reason").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("moderation_decisions_entity_idx").on(
      table.entityType,
      table.entityId,
    ),
  ],
)

