import { sql } from "drizzle-orm"
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  date,
} from "drizzle-orm/pg-core"

import { users } from "./auth.schema"
import {
  contributeCategoryEnum,
  contributionStatusEnum,
  reviewStatusEnum,
  reviewTargetEnum,
  verificationStatusEnum,
} from "./enums"
import { informationSources, upazilas } from "./geography.schema"

export const contributions = pgTable(
  "contributions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    submittedByUserId: text("submitted_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    category: contributeCategoryEnum("category").notNull(),
    targetEntityType: text("target_entity_type"),
    targetEntityId: uuid("target_entity_id"),
    status: contributionStatusEnum("status").notNull().default("PENDING"),
    sourceNote: text("source_note"),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("contributions_user_status_idx").on(
      table.submittedByUserId,
      table.status,
    ),
    index("contributions_status_idx").on(table.status),
    index("contributions_target_status_idx").on(
      table.targetEntityId,
      table.status,
    ),
  ],
)

export const stagedRevisions = pgTable("staged_revisions", {
  id: uuid("id").primaryKey().defaultRandom(),
  contributionId: uuid("contribution_id")
    .notNull()
    .unique()
    .references(() => contributions.id, { onDelete: "cascade" }),
  baseVersion: integer("base_version").notNull().default(1),
  proposedPayload: jsonb("proposed_payload").notNull(),
  diffSummary: jsonb("diff_summary"),
  appliedAt: timestamp("applied_at", { withTimezone: true }),
})

/** One answer per person to "is this proposed change right?". */
export const contributionVotes = pgTable(
  "contribution_votes",
  {
    contributionId: uuid("contribution_id")
      .notNull()
      .references(() => contributions.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    /** The version that was read. An edited proposal starts again from zero. */
    contributionVersion: integer("contribution_version").notNull(),
    agrees: boolean("agrees").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.contributionId, table.userId] }),
    index("contribution_votes_user_idx").on(table.userId),
  ],
)

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    targetType: reviewTargetEnum("target_type").notNull(),
    targetId: uuid("target_id").notNull(),
    rating: smallint("rating").notNull(),
    visitContext: text("visit_context"),
    comment: text("comment").notNull(),
    redactedComment: text("redacted_comment"),
    status: reviewStatusEnum("status").notNull().default("PENDING"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    deletedBy: text("deleted_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (table) => [
    check("reviews_rating_range_chk", sql`${table.rating} BETWEEN 1 AND 5`),
    uniqueIndex("reviews_active_author_target_uidx")
      .on(table.authorUserId, table.targetType, table.targetId)
      .where(sql`${table.deletedAt} IS NULL`),
    index("reviews_target_status_idx").on(
      table.targetType,
      table.targetId,
      table.status,
      table.deletedAt,
    ),
  ],
)

export const emergencyContacts = pgTable("emergency_contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  upazilaId: uuid("upazila_id").references(() => upazilas.id, {
    onDelete: "restrict",
  }),
  title: text("title").notNull(),
  phone: text("phone").notNull(),
  category: text("category").notNull(),
  is247: boolean("is_24_7").notNull().default(true),
  sourceId: uuid("source_id").references(() => informationSources.id, {
    onDelete: "restrict",
  }),
  verificationStatus: verificationStatusEnum("verification_status")
    .notNull()
    .default("PENDING"),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  version: integer("version").notNull().default(1),
  lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
})

export const communityWriteLimits = pgTable("community_write_limits", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  windowStartedAt: timestamp("window_started_at", {
    withTimezone: true,
  }).notNull(),
  requests: integer("requests").notNull(),
  /** Deleting a post does not give the day's turn back. */
  postDay: date("post_day"),
  postsOnDay: integer("posts_on_day").notNull().default(0),
})
