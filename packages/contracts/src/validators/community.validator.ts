import { z } from "zod"

import { ContributeCategorySchema } from "./common.validator"
import { ContributionSummarySchema } from "./contribution.validator"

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
      .min(10, "মতামত অন্তত ১০ অক্ষরের হতে হবে।")
      .max(1000, "মতামত ১০০০ অক্ষরের মধ্যে হতে হবে।"),
  })
  .strict()

export const ReviewUpdateSchema = z
  .object({
    rating: z.coerce.number().int().min(1).max(5).optional(),
    visitContext: z.string().trim().max(160).nullable().optional(),
    comment: z
      .string()
      .trim()
      .min(10, "মতামত অন্তত ১০ অক্ষরের হতে হবে।")
      .max(1000, "মতামত ১০০০ অক্ষরের মধ্যে হতে হবে।")
      .optional(),
  })
  .strict()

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
    publishedAt: z.iso.datetime().nullable(),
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
])

export const SafeContributionPayloadValueSchema = z.union([
  z.string().trim().max(1000),
  z.number().finite(),
  z.boolean(),
  z.null(),
  z.array(z.string().trim().max(120)).max(20),
])

export const ContributionSubmissionSchema = z
  .object({
    category: ContributeCategorySchema,
    targetEntityType: ContributionTargetEntityTypeSchema.optional(),
    targetEntityId: z.uuid("সঠিক টার্গেট আইডি দিন।").optional(),
    baseVersion: z.coerce.number().int().positive().default(1),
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

export const ContributionUpdateSchema = z
  .object({
    sourceNote: z.string().trim().max(300).nullable().optional(),
    proposedPayload: z
      .record(z.string().min(1).max(60), SafeContributionPayloadValueSchema)
      .refine((obj) => Object.keys(obj).length >= 1, {
        message: "অন্তত একটি প্রস্তাবিত তথ্য প্রদান করুন।",
      })
      .optional(),
  })
  .strict()

export const ContributionDetailSchema = ContributionSummarySchema.extend({
  baseVersion: z.number().int().positive(),
  proposedPayload: z.record(z.string(), z.unknown()),
  diffSummary: z.record(z.string(), z.unknown()).nullable(),
  appliedAt: z.iso.datetime().nullable(),
}).strict()
