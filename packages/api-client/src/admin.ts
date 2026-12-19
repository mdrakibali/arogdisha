import {
  AdminDoctorMutationSchema,
  AdminSpecialtyItemSchema,
  AdminChamberMutationSchema,
  AdminFacilityMutationSchema,
  AdminMedicalTestItemSchema,
  AdminTestPriceHistoryItemSchema,
  AdminAmbulanceMutationSchema,
  type AdminAmbulanceInputSchema,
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
  AdminArchivedResultSchema,
  AdminBloodBankServicesSchema,
  type AdminBloodBankServicesUpdateSchema,
  AdminEmergencyContactItemSchema,
  type AdminEmergencyContactUpdateSchema,
  type AdminFacilityInput,
  type AdminFacilityUpdate,
  AdminHospitalSectionsSchema,
  type AdminHospitalSectionsUpdateSchema,
  type AdminMedicalTestInput,
  type AdminRoleDelegationInput,
  type AdminSourceInput,
  AdminSourceItemSchema,
  type AdminSpecialtyInput,
  type AdminTestPriceUpsert,
  type AdminUserRoleUpdate,
  type AdminUserStatusUpdate,
  AdminUserSummarySchema,
  type AdminVerificationInput,
  AdminVerificationQueueItemSchema,
  type AdminVerificationQueueQuerySchema,
  AdminVerificationResultSchema,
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

import { createAdminDirectoryEndpoints } from "./admin-directory"
import {
  envelopeOf,
  paginatedEnvelopeOf,
  paginatedQuery,
} from "./admin-envelope"
import { createApiClient, type ApiClientConfig } from "./client"

export function createAdminClient(config: ApiClientConfig) {
  const { request } = createApiClient(config)

  return {
    ...createAdminDirectoryEndpoints(request),

    getHospitalSections: (id: string) =>
      request(
        `/api/v1/admin/facilities/${encodeURIComponent(id)}/hospital-sections`,
        envelopeOf(AdminHospitalSectionsSchema),
      ),

    updateHospitalSections: (
      id: string,
      body: z.input<typeof AdminHospitalSectionsUpdateSchema>,
    ) =>
      request(
        `/api/v1/admin/facilities/${encodeURIComponent(id)}/hospital-sections`,
        envelopeOf(AdminHospitalSectionsSchema),
        { method: "PATCH", body },
      ),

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
      request("/api/v1/admin/doctors", envelopeOf(AdminDoctorMutationSchema), {
        method: "POST",
        body,
      }),

    updateDoctor: (id: string, body: AdminDoctorUpdate) =>
      request(
        `/api/v1/admin/doctors/${encodeURIComponent(id)}`,
        envelopeOf(AdminDoctorMutationSchema),
        { method: "PATCH", body },
      ),

    createSpecialty: (body: AdminSpecialtyInput) =>
      request("/api/v1/admin/specialties", envelopeOf(AdminSpecialtyItemSchema), {
        method: "POST",
        body,
      }),

    createChamber: (body: AdminChamberInput) =>
      request("/api/v1/admin/chambers", envelopeOf(AdminChamberMutationSchema), {
        method: "POST",
        body,
      }),

    createFacility: (body: AdminFacilityInput) =>
      request("/api/v1/admin/facilities", envelopeOf(AdminFacilityMutationSchema), {
        method: "POST",
        body,
      }),

    updateFacility: (id: string, body: AdminFacilityUpdate) =>
      request(
        `/api/v1/admin/facilities/${encodeURIComponent(id)}`,
        envelopeOf(AdminFacilityMutationSchema),
        { method: "PATCH", body },
      ),

    createMedicalTest: (body: AdminMedicalTestInput) =>
      request("/api/v1/admin/tests", envelopeOf(AdminMedicalTestItemSchema), {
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

    createAmbulance: (body: z.input<typeof AdminAmbulanceInputSchema>) =>
      request("/api/v1/admin/ambulances", envelopeOf(AdminAmbulanceMutationSchema), { method: "POST", body }),
    listSpecialties: () => request("/api/v1/admin/specialties", envelopeOf(z.array(AdminSpecialtyItemSchema))),
    listMedicalTests: () => request("/api/v1/admin/tests", envelopeOf(z.array(AdminMedicalTestItemSchema))),
    getTestPriceHistory: (id: string) =>
      request(`/api/v1/admin/test-prices/${encodeURIComponent(id)}/history`,
        envelopeOf(z.array(AdminTestPriceHistoryItemSchema))),

    listBloodBankServices: (id: string) =>
      request(`/api/v1/admin/facilities/${encodeURIComponent(id)}/blood-bank-services`, envelopeOf(AdminBloodBankServicesSchema)),
    saveBloodBankServices: (id: string, body: z.input<typeof AdminBloodBankServicesUpdateSchema>) =>
      request(`/api/v1/admin/facilities/${encodeURIComponent(id)}/blood-bank-services`,
        envelopeOf(AdminBloodBankServicesSchema), { method: "PATCH", body }),

    listEmergencyContacts: () => request("/api/v1/admin/emergency", envelopeOf(z.array(AdminEmergencyContactItemSchema))),
    updateEmergencyContact: (id: string, body: z.input<typeof AdminEmergencyContactUpdateSchema>) =>
      request(`/api/v1/admin/emergency/${encodeURIComponent(id)}`, envelopeOf(AdminEmergencyContactItemSchema), { method: "PATCH", body }),
    archiveEmergencyContact: (id: string) =>
      request(`/api/v1/admin/emergency/${encodeURIComponent(id)}`, envelopeOf(AdminArchivedResultSchema), { method: "DELETE" }),

    createEmergencyContact: (body: AdminEmergencyContactInput) =>
      request("/api/v1/admin/emergency", envelopeOf(AdminEmergencyContactItemSchema), {
        method: "POST",
        body,
      }),

    listSources: () =>
      request(
        "/api/v1/admin/sources",
        envelopeOf(z.array(AdminSourceItemSchema)),
      ),

    getVerificationQueue: (
      options: Partial<z.output<typeof AdminVerificationQueueQuerySchema>> = {},
    ) => {
      const { page, limit, ...filters } = options
      const query = paginatedQuery(page ?? 1, limit ?? 20, filters)
      return request(
        `/api/v1/admin/verification?${query}`,
        paginatedEnvelopeOf(AdminVerificationQueueItemSchema),
      )
    },

    createSource: (body: AdminSourceInput) =>
      request("/api/v1/admin/sources", envelopeOf(AdminSourceItemSchema), {
        method: "POST",
        body,
      }),

    verifyRecord: (body: AdminVerificationInput) =>
      request(
        "/api/v1/admin/verification",
        envelopeOf(AdminVerificationResultSchema),
        {
          method: "POST",
          body,
        },
      ),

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
