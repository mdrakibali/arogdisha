import {
  type AccountStatus,
  ContributionSummarySchema,
  type ContributionStatus,
  type ReviewStatus,
  AdminAuditEventItemSchema,
  type AdminChamberInput,
  AdminDashboardSummarySchema,
  type AdminDoctorInput,
  type AdminDoctorUpdate,
  type AdminEmergencyContactInput,
  type AdminFacilityInput,
  type AdminFacilityUpdate,
  type AdminMedicalTestInput,
  type AdminRoleDelegationInput,
  type AdminSourceInput,
  type AdminSpecialtyInput,
  type AdminTestPriceUpsert,
  type AdminUserRoleUpdate,
  type AdminUserStatusUpdate,
  AdminUserSummarySchema,
  type AdminVerificationInput,
  PaginationMetaSchema,
  type UserRole,
} from "@arogdisha/contracts"
import {
  AdminTestPriceItemSchema,
  AdminTestPriceRecordSchema,
} from "@arogdisha/contracts/validators/admin-directory"
import {
  AdminDelegationDtoSchema,
  AdminDelegationListItemSchema,
} from "@arogdisha/contracts/validators/admin-governance"
import {
  AdminContributionQueueItemSchema,
  AdminReviewQueueItemSchema,
  ContributionApprovalInputSchema,
  ContributionDecisionInputSchema,
  ReviewApprovalInputSchema,
  ReviewDecisionInputSchema,
  ReviewDecisionResultSchema,
} from "@arogdisha/contracts/validators/community"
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

function paginatedQuery(
  page: number,
  limit: number,
  filters: Record<string, string | undefined>,
) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) query.set(key, value)
  }
  return query
}

export function createAdminClient(config: ApiClientConfig) {
  const { request } = createApiClient(config)

  return {
    getDashboard: () =>
      request(
        "/api/v1/admin/dashboard",
        envelopeOf(AdminDashboardSummarySchema),
      ),

    getAuditEvents: (
      page = 1,
      limit = 20,
      filters: {
        actorUserId?: string
        action?: string
        entityType?: string
        entityId?: string
      } = {},
    ) =>
      request(
        `/api/v1/admin/audit-events?${paginatedQuery(page, limit, filters)}`,
        paginatedEnvelopeOf(AdminAuditEventItemSchema),
      ),

    getUsers: (
      page = 1,
      limit = 20,
      filters: { q?: string; role?: UserRole; status?: AccountStatus } = {},
    ) =>
      request(
        `/api/v1/admin/users?${paginatedQuery(page, limit, filters)}`,
        paginatedEnvelopeOf(AdminUserSummarySchema),
      ),

    getUserById: (id: string) =>
      request(
        `/api/v1/admin/users/${encodeURIComponent(id)}`,
        envelopeOf(AdminUserSummarySchema),
      ),

    updateUserStatus: (id: string, body: AdminUserStatusUpdate) =>
      request(
        `/api/v1/admin/users/${encodeURIComponent(id)}/status`,
        envelopeOf(AdminUserSummarySchema),
        { method: "PATCH", body },
      ),

    updateUserRole: (id: string, body: AdminUserRoleUpdate) =>
      request(
        `/api/v1/admin/users/${encodeURIComponent(id)}/role`,
        envelopeOf(AdminUserSummarySchema),
        { method: "PATCH", body },
      ),

    getRoleDelegations: () =>
      request(
        "/api/v1/admin/role-delegations",
        envelopeOf(z.array(AdminDelegationListItemSchema)),
      ),

    createRoleDelegation: (body: AdminRoleDelegationInput) =>
      request(
        "/api/v1/admin/role-delegations",
        envelopeOf(AdminDelegationDtoSchema),
        {
          method: "POST",
          body,
        },
      ),

    revokeRoleDelegation: (id: string) =>
      request(
        `/api/v1/admin/role-delegations/${encodeURIComponent(id)}`,
        envelopeOf(z.object({ id: z.uuid(), revoked: z.literal(true) })),
        { method: "DELETE" },
      ),

    createDoctor: (body: AdminDoctorInput) =>
      request("/api/v1/admin/doctors", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

    updateDoctor: (id: string, body: AdminDoctorUpdate) =>
      request(
        `/api/v1/admin/doctors/${encodeURIComponent(id)}`,
        envelopeOf(z.unknown()),
        { method: "PATCH", body },
      ),

    createSpecialty: (body: AdminSpecialtyInput) =>
      request("/api/v1/admin/specialties", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

    createChamber: (body: AdminChamberInput) =>
      request("/api/v1/admin/chambers", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

    createFacility: (body: AdminFacilityInput) =>
      request("/api/v1/admin/facilities", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

    updateFacility: (id: string, body: AdminFacilityUpdate) =>
      request(
        `/api/v1/admin/facilities/${encodeURIComponent(id)}`,
        envelopeOf(z.unknown()),
        { method: "PATCH", body },
      ),

    createMedicalTest: (body: AdminMedicalTestInput) =>
      request("/api/v1/admin/tests", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

    listTestPrices: (
      options: {
        page?: number
        limit?: number
        testId?: string
        facilityId?: string
        upazila?: string
        q?: string
      } = {},
    ) => {
      const { page = 1, limit = 20, ...filters } = options
      return request(
        `/api/v1/admin/test-prices?${paginatedQuery(page, limit, filters)}`,
        paginatedEnvelopeOf(AdminTestPriceItemSchema),
      )
    },

    getTestPrice: (id: string) =>
      request(
        `/api/v1/admin/test-prices/${encodeURIComponent(id)}`,
        envelopeOf(AdminTestPriceItemSchema),
      ),

    upsertTestPrice: (body: AdminTestPriceUpsert) =>
      request(
        "/api/v1/admin/test-prices",
        envelopeOf(AdminTestPriceRecordSchema),
        {
          method: "POST",
          body,
        },
      ),

    createEmergencyContact: (body: AdminEmergencyContactInput) =>
      request("/api/v1/admin/emergency", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

    createSource: (body: AdminSourceInput) =>
      request("/api/v1/admin/sources", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

    verifyRecord: (body: AdminVerificationInput) =>
      request("/api/v1/admin/verification", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

    getReviews: (page = 1, limit = 20, status?: ReviewStatus) =>
      request(
        `/api/v1/admin/reviews?${paginatedQuery(page, limit, { status })}`,
        paginatedEnvelopeOf(AdminReviewQueueItemSchema),
      ),

    getContributions: (page = 1, limit = 20, status?: ContributionStatus) =>
      request(
        `/api/v1/admin/contributions?${paginatedQuery(page, limit, { status })}`,
        paginatedEnvelopeOf(AdminContributionQueueItemSchema),
      ),

    getReviewById: (id: string) =>
      request(
        `/api/v1/admin/reviews/${encodeURIComponent(id)}`,
        envelopeOf(AdminReviewQueueItemSchema),
      ),

    getContributionById: (id: string) =>
      request(
        `/api/v1/admin/contributions/${encodeURIComponent(id)}`,
        envelopeOf(AdminContributionQueueItemSchema),
      ),

    approveReview: (
      id: string,
      body: z.input<typeof ReviewApprovalInputSchema>,
    ) =>
      request(
        `/api/v1/admin/reviews/${encodeURIComponent(id)}/approve`,
        envelopeOf(ReviewDecisionResultSchema),
        { method: "POST", body },
      ),

    rejectReview: (
      id: string,
      body: z.input<typeof ReviewDecisionInputSchema>,
    ) =>
      request(
        `/api/v1/admin/reviews/${encodeURIComponent(id)}/reject`,
        envelopeOf(ReviewDecisionResultSchema),
        { method: "POST", body },
      ),

    approveContribution: (
      id: string,
      body: z.input<typeof ContributionApprovalInputSchema>,
    ) =>
      request(
        `/api/v1/admin/contributions/${encodeURIComponent(id)}/approve`,
        envelopeOf(ContributionSummarySchema),
        { method: "POST", body },
      ),

    rejectContribution: (
      id: string,
      body: z.input<typeof ContributionDecisionInputSchema>,
    ) =>
      request(
        `/api/v1/admin/contributions/${encodeURIComponent(id)}/reject`,
        envelopeOf(ContributionSummarySchema),
        { method: "POST", body },
      ),
    requestContributionRevision: (
      id: string,
      body: z.input<typeof ContributionDecisionInputSchema>,
    ) =>
      request(
        `/api/v1/admin/contributions/${encodeURIComponent(id)}/request-revision`,
        envelopeOf(ContributionSummarySchema),
        { method: "POST", body },
      ),
  }
}
