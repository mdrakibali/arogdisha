import {
  DEFAULT_PAGE_SIZE,
  ReviewStatusSchema,
  ReviewTargetTypeSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

export const PublicReviewsQuerySchema = z.object({
  targetType: ReviewTargetTypeSchema,
  targetId: z.uuid("সঠিক টার্গেট আইডি দিন।"),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  sort: z.enum(["newest", "highest", "lowest"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
})

export const RatingSummaryQuerySchema = z.object({
  targetType: ReviewTargetTypeSchema,
  targetId: z.uuid("সঠিক টার্গেট আইডি দিন।"),
})

export const MyReviewsQuerySchema = z.object({
  status: ReviewStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
})

export type PublicReviewsQuery = z.infer<typeof PublicReviewsQuerySchema>
export type RatingSummaryQuery = z.infer<typeof RatingSummaryQuerySchema>
export type MyReviewsQuery = z.infer<typeof MyReviewsQuerySchema>
