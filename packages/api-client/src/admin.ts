import {
  AdminAuditEventItemSchema,
  type AdminChamberInput,
  AdminDashboardSummarySchema,
  type AdminDoctorInput,
  type AdminDoctorUpdate,
  type AdminEmergencyContactInput,
  type AdminFacilityInput,
  type AdminFacilityUpdate,
  type AdminMedicalTestInput,
  type AdminModerationReason,
  type AdminRoleDelegationInput,
  type AdminSourceInput,
  type AdminSpecialtyInput,
  type AdminTestPriceUpsert,
  type AdminUserRoleUpdate,
  type AdminUserStatusUpdate,
  AdminUserSummarySchema,
  type AdminVerificationInput,
  PaginationMetaSchema,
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

export function createAdminClient(config: ApiClientConfig) {
  const { request } = createApiClient(config)

  return {
    getDashboard: () =>
      request("/api/v1/admin/dashboard", envelopeOf(AdminDashboardSummarySchema)),

    getAuditEvents: (page = 1, limit = 20) =>
      request(
        `/api/v1/admin/audit-events?page=${page}&limit=${limit}`,
        paginatedEnvelopeOf(AdminAuditEventItemSchema),
      ),

    getUsers: (page = 1, limit = 20) =>
      request(
        `/api/v1/admin/users?page=${page}&limit=${limit}`,
        paginatedEnvelopeOf(AdminUserSummarySchema),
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

    createRoleDelegation: (body: AdminRoleDelegationInput) =>
      request("/api/v1/admin/role-delegations", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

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

    upsertTestPrice: (body: AdminTestPriceUpsert) =>
      request("/api/v1/admin/test-prices", envelopeOf(z.unknown()), {
        method: "POST",
        body,
      }),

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

    approveReview: (id: string, body: AdminModerationReason) =>
      request(
        `/api/v1/admin/reviews/${encodeURIComponent(id)}/approve`,
        envelopeOf(z.unknown()),
        { method: "POST", body },
      ),

    rejectReview: (id: string, body: AdminModerationReason) =>
      request(
        `/api/v1/admin/reviews/${encodeURIComponent(id)}/reject`,
        envelopeOf(z.unknown()),
        { method: "POST", body },
      ),

    approveContribution: (id: string, body: AdminModerationReason) =>
      request(
        `/api/v1/admin/contributions/${encodeURIComponent(id)}/approve`,
        envelopeOf(z.unknown()),
        { method: "POST", body },
      ),

    rejectContribution: (id: string, body: AdminModerationReason) =>
      request(
        `/api/v1/admin/contributions/${encodeURIComponent(id)}/reject`,
        envelopeOf(z.unknown()),
        { method: "POST", body },
      ),
  }
}
