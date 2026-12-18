import { sql } from "drizzle-orm"
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

import { users } from "./auth.schema"
import {
  complaintStatusEnum,
  contributeCategoryEnum,
  contributionStatusEnum,
  reviewStatusEnum,
  reviewTargetEnum,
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
    visitContextBn: text("visit_context_bn"),
    commentBn: text("comment_bn").notNull(),
    redactedCommentBn: text("redacted_comment_bn"),
    status: reviewStatusEnum("status").notNull().default("PENDING"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    deletedBy: text("deleted_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (table) => [
    check("reviews_rating_range_chk", sql`${table.rating} BETWEEN 1 AND 5`),
    index("reviews_target_status_idx").on(
      table.targetType,
      table.targetId,
      table.status,
      table.deletedAt,
    ),
  ],
)

export const complaints = pgTable(
  "complaints",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reporterUserId: text("reporter_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    targetType: text("target_type").notNull(),
    targetId: uuid("target_id"),
    category: text("category").notNull(),
    details: text("details").notNull(),
    status: complaintStatusEnum("status").notNull().default("PENDING"),
    assignedModeratorId: text("assigned_moderator_id").references(
      () => users.id,
      { onDelete: "set null" },
    ),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (table) => [
    index("complaints_status_mod_idx").on(
      table.status,
      table.assignedModeratorId,
    ),
  ],
)

export const emergencyContacts = pgTable("emergency_contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  upazilaId: uuid("upazila_id").references(() => upazilas.id, {
    onDelete: "restrict",
  }),
  titleBn: text("title_bn").notNull(),
  phone: text("phone").notNull(),
  category: text("category").notNull(),
  is247: boolean("is_24_7").notNull().default(true),
  sourceId: uuid("source_id").references(() => informationSources.id, {
    onDelete: "restrict",
  }),
  lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
})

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

