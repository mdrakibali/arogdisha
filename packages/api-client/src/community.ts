import {
  ChamberProposalSchema,
  ContributionDetailSchema,
  type ContributionStatus,
  type ContributeCategory,
  type ContributionSubmission,
  ContributionSummarySchema,
  type ContributionUpdate,
  type ProposalVoteInput,
  ProposalVoteResultSchema,
  MyReviewItemSchema,
  PaginationMetaSchema,
  PublishedReviewItemSchema,
  RatingSummarySchema,
  type ReviewSubmission,
  type ReviewStatus,
  type ReviewTargetType,
  type ReviewUpdate,
} from "@arogdisha/contracts"
import { z } from "zod"

import { createApiClient, type ApiClientConfig } from "./client"

function envelopeOf<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
    meta: z.object({ requestId: z.string().optional() }).optional(),
  })
}

function paginatedEnvelopeOf<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: z.array(itemSchema),
    meta: PaginationMetaSchema.extend({ requestId: z.string().optional() }),
  })
}

function activityPath(
  path: string,
  params: { page?: number; limit?: number; status?: string; category?: string },
) {
  const query = new URLSearchParams()
  if (params.page !== undefined) query.set("page", String(params.page))
  if (params.limit !== undefined) query.set("limit", String(params.limit))
  if (params.status !== undefined) query.set("status", params.status)
  if (params.category !== undefined) query.set("category", params.category)
  return query.size ? `${path}?${query}` : path
}

export function createCommunityClient(config: ApiClientConfig) {
  const { request } = createApiClient(config)

  return {
    getPublicReviews: (params: {
      targetType: ReviewTargetType
      targetId: string
      rating?: number
      sort?: "newest" | "highest" | "lowest"
      page?: number
      limit?: number
    }) => {
      const qs = new URLSearchParams()
      qs.set("targetType", params.targetType)
      qs.set("targetId", params.targetId)
      if (params.rating !== undefined) qs.set("rating", String(params.rating))
      if (params.sort) qs.set("sort", params.sort)
      if (params.page !== undefined) qs.set("page", String(params.page))
      if (params.limit !== undefined) qs.set("limit", String(params.limit))
      return request(
        `/api/v1/reviews?${qs.toString()}`,
        paginatedEnvelopeOf(PublishedReviewItemSchema),
      )
    },

    getRatingSummary: (targetType: ReviewTargetType, targetId: string) =>
      request(
        `/api/v1/reviews/summary?targetType=${encodeURIComponent(targetType)}&targetId=${encodeURIComponent(targetId)}`,
        envelopeOf(RatingSummarySchema),
      ),

    submitReview: (body: ReviewSubmission, turnstileToken?: string) =>
      request("/api/v1/reviews", envelopeOf(MyReviewItemSchema), {
        method: "POST",
        body,
        headers: turnstileToken
          ? { "X-Turnstile-Token": turnstileToken }
          : undefined,
      }),

    getMyReviews: (
      params: { page?: number; limit?: number; status?: ReviewStatus } = {},
    ) =>
      request(
        activityPath("/api/v1/me/reviews", params),
        paginatedEnvelopeOf(MyReviewItemSchema),
      ),

    updateMyReview: (id: string, body: ReviewUpdate) =>
      request(
        `/api/v1/reviews/${encodeURIComponent(id)}`,
        envelopeOf(MyReviewItemSchema),
        { method: "PATCH", body },
      ),

    deleteMyReview: (id: string) =>
      request(
        `/api/v1/reviews/${encodeURIComponent(id)}`,
        envelopeOf(z.object({ id: z.string(), deleted: z.boolean() })),
        { method: "DELETE", body: {} },
      ),

    submitContribution: (
      body: ContributionSubmission,
      turnstileToken?: string,
    ) =>
      request("/api/v1/contributions", envelopeOf(ContributionDetailSchema), {
        method: "POST",
        body,
        headers: turnstileToken
          ? { "X-Turnstile-Token": turnstileToken }
          : undefined,
      }),

    getMyContributions: (
      params: {
        page?: number
        limit?: number
        status?: ContributionStatus
        category?: ContributeCategory
      } = {},
    ) =>
      request(
        activityPath("/api/v1/me/contributions", params),
        paginatedEnvelopeOf(ContributionSummarySchema),
      ),

    getChamberProposals: (doctorId: string) =>
      request(
        `/api/v1/contributions/open?doctorId=${encodeURIComponent(doctorId)}`,
        envelopeOf(z.array(ChamberProposalSchema)),
      ),

    voteOnProposal: (id: string, body: ProposalVoteInput) =>
      request(
        `/api/v1/contributions/${encodeURIComponent(id)}/votes`,
        envelopeOf(ProposalVoteResultSchema),
        { method: "POST", body },
      ),

    getMyContributionById: (id: string) =>
      request(
        `/api/v1/contributions/${encodeURIComponent(id)}`,
        envelopeOf(ContributionDetailSchema),
      ),

    updateMyContribution: (
      id: string,
      body: ContributionUpdate,
      turnstileToken?: string,
    ) =>
      request(
        `/api/v1/contributions/${encodeURIComponent(id)}`,
        envelopeOf(ContributionDetailSchema),
        {
          method: "PATCH",
          body,
          headers: turnstileToken
            ? { "X-Turnstile-Token": turnstileToken }
            : undefined,
        },
      ),

    withdrawMyContribution: (id: string) =>
      request(
        `/api/v1/contributions/${encodeURIComponent(id)}/withdraw`,
        envelopeOf(ContributionSummarySchema),
        { method: "POST", body: {} },
      ),
  }
}
