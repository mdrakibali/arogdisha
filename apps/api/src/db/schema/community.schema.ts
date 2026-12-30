import { sql } from "drizzle-orm"
import {
  boolean,
  check,
  date,
  index,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"

import { users } from "./auth.schema"
import {
  bloodGroupEnum,
  communityStatusEnum,
  communityTargetEnum,
  postKindEnum,
  reportReasonEnum,
  savedEntityEnum,
} from "./enums"
import { upazilas } from "./geography.schema"

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow()

export const savedItems = pgTable(
  "saved_items",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    entityType: savedEntityEnum("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.entityType, table.entityId] }),
  ],
)

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    href: text("href").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index("notifications_user_created_idx").on(table.userId, table.createdAt),
    index("notifications_unread_idx")
      .on(table.userId)
      .where(sql`${table.readAt} is null`),
  ],
)

export const bloodDonors = pgTable(
  "blood_donors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    bloodGroup: bloodGroupEnum("blood_group").notNull(),
    upazilaId: uuid("upazila_id")
      .notNull()
      .references(() => upazilas.id, { onDelete: "restrict" }),
    phone: text("phone").notNull(),
    lastDonatedOn: date("last_donated_on"),
    isAvailable: boolean("is_available").notNull().default(true),
    showPhoto: boolean("show_photo").notNull().default(true),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("blood_donors_group_idx").on(table.bloodGroup, table.isAvailable),
  ],
)

/** Who asked for a donor's number, so misuse can be traced and limited. */
export const donorContactViews = pgTable(
  "donor_contact_views",
  {
    donorId: uuid("donor_id")
      .notNull()
      .references(() => bloodDonors.id, { onDelete: "cascade" }),
    viewerUserId: text("viewer_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (table) => [
    primaryKey({ columns: [table.donorId, table.viewerUserId] }),
    index("donor_contact_views_viewer_idx").on(
      table.viewerUserId,
      table.createdAt,
    ),
  ],
)

export const communityPosts = pgTable(
  "community_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: postKindEnum("kind").notNull(),
    body: text("body").notNull(),
    /** The asker's name is shown to moderators only. */
    hideName: boolean("hide_name").notNull().default(false),
    upazilaId: uuid("upazila_id").references(() => upazilas.id, {
      onDelete: "restrict",
    }),
    bloodGroup: bloodGroupEnum("blood_group"),
    bags: smallint("bags"),
    neededOn: date("needed_on"),
    place: text("place"),
    contactPhone: text("contact_phone"),
    status: communityStatusEnum("status").notNull().default("VISIBLE"),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "community_posts_blood_chk",
      sql`(${table.kind} = 'BLOOD') = (${table.bloodGroup} is not null and ${table.bags} is not null and ${table.neededOn} is not null and ${table.place} is not null)`,
    ),
    index("community_posts_status_created_idx").on(
      table.status,
      table.createdAt,
    ),
    index("community_posts_author_idx").on(table.authorUserId),
  ],
)

export const postComments = pgTable(
  "post_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => communityPosts.id, { onDelete: "cascade" }),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    status: communityStatusEnum("status").notNull().default("VISIBLE"),
    createdAt: createdAt(),
  },
  (table) => [
    index("post_comments_post_created_idx").on(table.postId, table.createdAt),
  ],
)

export const postHelpfulMarks = pgTable(
  "post_helpful_marks",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => communityPosts.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.postId, table.userId] })],
)

export const communityReports = pgTable(
  "community_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    targetType: communityTargetEnum("target_type").notNull(),
    targetId: uuid("target_id").notNull(),
    reporterUserId: text("reporter_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reason: reportReasonEnum("reason").notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex("community_reports_once_uidx").on(
      table.targetType,
      table.targetId,
      table.reporterUserId,
    ),
  ],
)
