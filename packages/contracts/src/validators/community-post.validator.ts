import { z } from "zod"

import { DEFAULT_PAGE_SIZE } from "../constants/pagination.constant"
import {
  BloodGroupSchema,
  MobileNumberSchema,
  latinDigits,
} from "./blood-donor.validator"

export const PostKindSchema = z.enum(["QUESTION", "BLOOD", "NOTICE"])
export const CommunityStatusSchema = z.enum(["VISIBLE", "PENDING", "HIDDEN"])
export const CommunityTargetSchema = z.enum(["post", "comment"])

const postBody = z
  .string()
  .trim()
  .min(10, "অন্তত ১০ অক্ষর লিখুন।")
  .max(1200, "১২০০ অক্ষরের মধ্যে লিখুন।")

export const BloodNeedSchema = z
  .object({
    bloodGroup: BloodGroupSchema,
    bags: z.preprocess(
      (value) =>
        typeof value === "string" ? Number(latinDigits(value)) : value,
      z
        .number("কত ব্যাগ লাগবে সংখ্যায় লিখুন।")
        .int("পূর্ণ সংখ্যা লিখুন।")
        .min(1, "অন্তত ১ ব্যাগ লিখুন।")
        .max(10, "সর্বোচ্চ ১০ ব্যাগ লেখা যায়।"),
    ),
    neededOn: z.iso.date("কবে লাগবে, তারিখ দিন।"),
    place: z
      .string()
      .trim()
      .min(3, "কোন হাসপাতাল বা ক্লিনিকে লাগবে লিখুন।")
      .max(160, "১৬০ অক্ষরের মধ্যে লিখুন।"),
    contactPhone: MobileNumberSchema,
  })
  .strict()

export const CommunityPostInputSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.enum(["QUESTION", "NOTICE"]),
      body: postBody,
      upazilaSlug: z.string().min(1).nullable(),
      hideName: z.boolean(),
    })
    .strict(),
  z
    .object({
      kind: z.literal("BLOOD"),
      body: z.string().trim().max(600, "৬০০ অক্ষরের মধ্যে লিখুন।"),
      upazilaSlug: z.string().min(1).nullable(),
      blood: BloodNeedSchema,
    })
    .strict(),
])

const AuthorSchema = z
  .object({
    name: z.string(),
    /** Profile photo when the author chose to show their name. */
    imageUrl: z.string().nullable().optional(),
    /** Contributions a moderator or local people approved. */
    approvedContributions: z.number().int().nonnegative(),
  })
  .strict()

export const CommunityPostSchema = z
  .object({
    id: z.uuid(),
    kind: PostKindSchema,
    body: z.string(),
    upazilaName: z.string().nullable(),
    blood: z
      .object({
        bloodGroup: BloodGroupSchema,
        bags: z.number().int(),
        neededOn: z.iso.date(),
        place: z.string(),
        /** Null once the need is met or the day has passed. */
        contactPhone: z.string().nullable(),
      })
      .strict()
      .nullable(),
    author: AuthorSchema,
    status: CommunityStatusSchema,
    isMine: z.boolean(),
    isResolved: z.boolean(),
    commentCount: z.number().int().nonnegative(),
    helpfulCount: z.number().int().nonnegative(),
    markedHelpful: z.boolean(),
    createdAt: z.iso.datetime(),
  })
  .strict()

export const CommunityPostQuerySchema = z.object({
  kind: PostKindSchema.optional(),
  bloodGroup: BloodGroupSchema.optional(),
  /** Only the signed-in person's own posts. */
  mine: z.literal("yes").optional(),
  /** Only posts still waiting: not settled, and the day has not passed. */
  open: z.literal("yes").optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
})

export const PostCommentInputSchema = z
  .object({
    body: z
      .string()
      .trim()
      .min(2, "কমেন্ট লিখুন।")
      .max(600, "৬০০ অক্ষরের মধ্যে লিখুন।"),
  })
  .strict()

export const PostCommentSchema = z
  .object({
    id: z.uuid(),
    body: z.string(),
    author: AuthorSchema,
    status: CommunityStatusSchema,
    isMine: z.boolean(),
    createdAt: z.iso.datetime(),
  })
  .strict()

export const ReportReasonSchema = z.enum(
  ["BROKER", "WRONG", "ABUSE", "PRIVATE"],
  "কারণ বেছে নিন।",
)

export const CommunityReportInputSchema = z
  .object({
    targetType: CommunityTargetSchema,
    targetId: z.uuid(),
    reason: ReportReasonSchema,
  })
  .strict()

export const AdminCommunityItemSchema = z
  .object({
    id: z.uuid(),
    targetType: CommunityTargetSchema,
    kind: PostKindSchema.nullable(),
    body: z.string(),
    authorName: z.string(),
    status: CommunityStatusSchema,
    reports: z.number().int().nonnegative(),
    reportReasons: z
      .array(
        z
          .object({
            reason: ReportReasonSchema,
            count: z.number().int().nonnegative(),
          })
          .strict(),
      )
      .optional(),
    createdAt: z.iso.datetime(),
  })
  .strict()

export const AdminCommunityQuerySchema = z.object({
  status: CommunityStatusSchema.optional(),
  onlyReported: z.literal("yes").optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
})

export const AdminCommunityDecisionSchema = z
  .object({ status: z.enum(["VISIBLE", "HIDDEN"]) })
  .strict()
