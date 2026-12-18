import type { z } from "zod"

import type {
  ContributionDetailSchema,
  ContributionSubmissionSchema,
  ContributionTargetEntityTypeSchema,
  ContributionUpdateSchema,
  MyReviewItemSchema,
  RatingDistributionSchema,
  RatingSummarySchema,
  ReviewStatusSchema,
  ReviewSubmissionSchema,
  ReviewTargetTypeSchema,
  ReviewUpdateSchema,
} from "../validators/community.validator"

export type ReviewTargetType = z.infer<typeof ReviewTargetTypeSchema>
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>
export type RatingDistribution = z.infer<typeof RatingDistributionSchema>
export type RatingSummary = z.infer<typeof RatingSummarySchema>
export type ReviewSubmission = z.infer<typeof ReviewSubmissionSchema>
export type ReviewUpdate = z.infer<typeof ReviewUpdateSchema>
export type MyReviewItem = z.infer<typeof MyReviewItemSchema>
export type ContributionTargetEntityType = z.infer<
  typeof ContributionTargetEntityTypeSchema
>
export type ContributionSubmission = z.infer<
  typeof ContributionSubmissionSchema
>
export type ContributionUpdate = z.infer<typeof ContributionUpdateSchema>
export type ContributionDetail = z.infer<typeof ContributionDetailSchema>
