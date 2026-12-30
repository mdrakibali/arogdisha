import { z } from "zod"

import { DEFAULT_PAGE_SIZE } from "../constants/pagination.constant"
import { ContributeCategorySchema } from "./common.validator"
import {
  CorrectionPayloadSchemas,
  ContributionChamberSchema,
  ContributionClinicServiceSchema,
  ContributionServiceSchema,
  NewContributionPayloadSchemas,
} from "./contribution-payload.validator"
import { AdminChamberInputSchema } from "./admin-directory.validator"
import { ThakurgaonUpazilaSlugSchema } from "./facility.validator"
import {
  ContributionStatusSchema,
  ContributionSummarySchema,
} from "./contribution.validator"

export const ReviewTargetTypeSchema = z.enum([
  "doctor",
  "clinic_diagnostic",
  "blood_bank",
])

export const ReviewStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"])

export const RatingDistributionSchema = z
  .object({
    "1": z.number().int().nonnegative(),
    "2": z.number().int().nonnegative(),
    "3": z.number().int().nonnegative(),
    "4": z.number().int().nonnegative(),
    "5": z.number().int().nonnegative(),
  })
  .strict()

export const RatingSummarySchema = z
  .object({
    averageRating: z.number().min(1).max(5).nullable(),
    totalReviews: z.number().int().nonnegative(),
    distribution: RatingDistributionSchema,
  })
  .strict()

export const ReviewSubmissionSchema = z
  .object({
    targetType: ReviewTargetTypeSchema,
    targetId: z.uuid("সঠিক টার্গেট আইডি দিন।"),
    rating: z.coerce
      .number()
      .int()
      .min(1, "রেটিং ১ থেকে ৫ এর মধ্যে হতে হবে।")
      .max(5, "রেটিং ১ থেকে ৫ এর মধ্যে হতে হবে।"),
    visitContext: z.string().trim().max(160).optional(),
    comment: z
      .string()
      .trim()
      .min(10, "রিভিউ অন্তত ১০ অক্ষরের হতে হবে।")
      .max(1000, "রিভিউ ১০০০ অক্ষরের মধ্যে হতে হবে।"),
  })
  .strict()

export const ReviewUpdateSchema = z
  .object({
    rating: z.coerce.number().int().min(1).max(5).optional(),
    visitContext: z.string().trim().max(160).nullable().optional(),
    comment: z
      .string()
      .trim()
      .min(10, "রিভিউ অন্তত ১০ অক্ষরের হতে হবে।")
      .max(1000, "রিভিউ ১০০০ অক্ষরের মধ্যে হতে হবে।")
      .optional(),
  })
  .strict()
  .refine((input) => Object.keys(input).length > 0, {
    message: "রিভিউয়ের অন্তত একটি কিছু বদলান।",
  })

export const MyReviewItemSchema = z
  .object({
    id: z.string().min(1),
    targetType: ReviewTargetTypeSchema,
    targetId: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    visitContext: z.string().nullable(),
    comment: z.string().min(1),
    status: ReviewStatusSchema,
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    publishedAt: z.iso.datetime().nullable(),
    rejectionFeedback: z
      .strictObject({
        reason: z.string(),
        createdAt: z.iso.datetime(),
      })
      .nullable()
      .default(null),
  })
  .strict()

export const ContributionTargetEntityTypeSchema = z.enum([
  "doctor",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
  "ambulance",
  "hospital",
  "test_price",
  "emergency_contact",
  "doctor_chamber",
  "blood_bank_service",
  "hospital_fee",
])

export const SafeContributionPayloadValueSchema = z.union([
  z.string().trim().max(1000),
  z.number().finite(),
  z.boolean(),
  z.null(),
  z.array(z.string().trim().max(120)).max(20),
  AdminChamberInputSchema.shape.slots.unwrap(),
  z.array(ContributionChamberSchema).max(12),
  z.array(ContributionClinicServiceSchema).max(20),
  z.array(ContributionServiceSchema).max(20),
])

export const ContributionSubmissionSchema = z
  .object({
    category: ContributeCategorySchema,
    targetEntityType: ContributionTargetEntityTypeSchema.optional(),
    targetEntityId: z.uuid("সঠিক টার্গেট আইডি দিন।").optional(),
    baseVersion: z.coerce.number().int().positive().optional(),
    sourceNote: z.string().trim().max(300).optional(),
    proposedPayload: z
      .record(z.string().min(1).max(60), SafeContributionPayloadValueSchema)
      .refine((obj) => Object.keys(obj).length >= 1, {
        message: "অন্তত একটি প্রস্তাবিত তথ্য প্রদান করুন।",
      })
      .refine((obj) => Object.keys(obj).length <= 25, {
        message: "সর্বাধিক ২৫টি ফিল্ড একসাথে জমা দেওয়া যাবে।",
      }),
  })
  .strict()
  .superRefine((input, context) => {
    if (input.targetEntityType && input.targetEntityId) {
      const category =
        input.targetEntityType === "clinic_diagnostic"
          ? "clinic"
          : input.targetEntityType
      if (input.category !== "correction" && input.category !== category) {
        context.addIssue({
          code: "custom",
          path: ["category"],
          message: "প্রস্তাবের বিভাগ ও সংশ্লিষ্ট রেকর্ডের ধরন মেলেনি।",
        })
      }
      validateContributionPayload(
        CorrectionPayloadSchemas[input.targetEntityType],
        input.proposedPayload,
        context,
      )
      return
    }
    if (
      input.category === "correction" ||
      input.targetEntityType ||
      input.targetEntityId
    ) {
      context.addIssue({
        code: "custom",
        path: [input.targetEntityType ? "targetEntityId" : "targetEntityType"],
        message: "সংশোধনের জন্য সংশ্লিষ্ট রেকর্ডের ধরন ও আইডি দিন।",
      })
      return
    }
    validateContributionPayload(
      NewContributionPayloadSchemas[input.category],
      input.proposedPayload,
      context,
    )
  })

function validateContributionPayload(
  schema: z.ZodType | null,
  payload: unknown,
  context: z.RefinementCtx,
) {
  const result = schema?.safeParse(payload)
  if (result?.success) return
  for (const issue of result?.error.issues ?? []) {
    context.addIssue({
      code: "custom",
      path: ["proposedPayload", ...issue.path],
      message: issue.message,
    })
  }
  if (!result)
    context.addIssue({
      code: "custom",
      path: ["proposedPayload"],
      message: "এই রেকর্ডের জন্য অনুমোদিত প্রস্তাবিত তথ্য দিন।",
    })
}

export const ContributionUpdateSchema = z
  .object({
    baseVersion: z.number().int().positive().optional(),
    expectedVersion: z.number().int().positive().optional(),
    sourceNote: z.string().trim().max(300).nullable().optional(),
    proposedPayload: z
      .record(z.string().min(1).max(60), SafeContributionPayloadValueSchema)
      .refine((obj) => Object.keys(obj).length >= 1, {
        message: "অন্তত একটি প্রস্তাবিত তথ্য প্রদান করুন।",
      })
      .refine((obj) => Object.keys(obj).length <= 25, {
        message: "সর্বাধিক ২৫টি ফিল্ড একসাথে জমা দেওয়া যাবে।",
      })
      .optional(),
  })
  .strict()
  .refine(
    (input) =>
      input.sourceNote !== undefined || input.proposedPayload !== undefined,
    {
      message: "অন্তত একটি তথ্য বদলান।",
    },
  )
  .refine(
    (input) =>
      input.baseVersion === undefined || input.proposedPayload !== undefined,
    {
      message: "মূল রেকর্ডের সাথে মেলাতে সংশোধিত তথ্য পুনরায় দিন।",
      path: ["baseVersion"],
    },
  )

export const ContributionDetailSchema = ContributionSummarySchema.extend({
  baseVersion: z.number().int().positive(),
  proposedPayload: z.record(z.string(), z.unknown()),
  diffSummary: z.record(z.string(), z.unknown()).nullable(),
  appliedAt: z.iso.datetime().nullable(),
  conflict: z.boolean(),
  currentTargetVersion: z.number().int().positive().nullable(),
  moderationHistory: z
    .array(
      z.strictObject({
        decision: z.enum(["APPROVED", "REJECTED", "NEEDS_REVISION"]),
        reason: z.string(),
        createdAt: z.iso.datetime(),
      }),
    )
    .default([]),
}).strict()

const moderationReason = z
  .string()
  .trim()
  .min(3, "সিদ্ধান্তের কারণ লিখুন।")
  .max(400)

export const ReviewDecisionInputSchema = z
  .object({
    reason: moderationReason,
    expectedUpdatedAt: z.iso.datetime(),
  })
  .strict()

export const ReviewApprovalInputSchema = ReviewDecisionInputSchema.extend({
  redactedComment: z.string().trim().min(1).max(1000).optional(),
  removeVisitContext: z.boolean().optional(),
})

export const ContributionDecisionInputSchema = z
  .object({
    reason: moderationReason,
    expectedVersion: z.number().int().positive(),
  })
  .strict()

export const ContributionApprovalInputSchema =
  ContributionDecisionInputSchema.extend({
    sourceId: z.uuid().optional(),
    /** The moderator confirmed the source, so the record is verified on approval. */
    markVerified: z.boolean().optional(),
  }).refine((input) => !input.markVerified || input.sourceId !== undefined, {
    path: ["sourceId"],
    message: "যাচাইকৃত হিসেবে প্রকাশ করতে তথ্যসূত্র বেছে নিন।",
  })

export const ReviewDecisionResultSchema = MyReviewItemSchema.pick({
  id: true,
  status: true,
  updatedAt: true,
})

const moderationQueueFilters = z.strictObject({
  q: z.string().trim().max(120).optional(),
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
})

export const AdminReviewQueueQuerySchema = moderationQueueFilters.extend({
  status: ReviewStatusSchema.optional(),
  targetType: ReviewTargetTypeSchema.optional(),
  /** Only what is public without an admin's decision. */
  unattended: z.literal("yes").optional(),
})

export const AdminContributionQueueQuerySchema = moderationQueueFilters.extend({
  status: ContributionStatusSchema.optional(),
  category: ContributeCategorySchema.optional(),
  /** Only what is public without an admin's decision. */
  unattended: z.literal("yes").optional(),
})

export const AdminReviewQueueItemSchema = MyReviewItemSchema.extend({
  authorName: z.string(),
  targetName: z.string().nullable().optional(),
  targetSlug: z.string().nullable().optional(),
  upazila: ThakurgaonUpazilaSlugSchema.nullable().optional(),
  redactedComment: z.string().nullable(),
})

export const AdminContributionQueueItemSchema =
  ContributionSummarySchema.extend({
    submittedByName: z.string(),
    targetName: z.string().nullable().optional(),
    upazila: ThakurgaonUpazilaSlugSchema.nullable().optional(),
    proposedPayload: z.record(z.string(), z.unknown()).nullable(),
    baseVersion: z.number().int().positive().nullable(),
  })

export const AdminContributionDetailSchema =
  AdminContributionQueueItemSchema.extend(
    ContributionDetailSchema.pick({
      moderationHistory: true,
      appliedAt: true,
      currentTargetVersion: true,
      conflict: true,
    }).shape,
  )
    .extend({
      currentValues: z.record(z.string(), z.unknown()).nullable().optional(),
    })
    .strict()
