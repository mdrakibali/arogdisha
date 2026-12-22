import {
  AdminAmbulanceItemSchema,
  AdminArchiveResultSchema,
  AdminChamberDeactivateResultSchema,
  AdminChamberItemSchema,
  AdminDoctorDetailSchema,
  AdminDoctorListItemSchema,
  AdminFacilityDetailSchema,
  AdminFacilityListItemSchema,
  AdminMedicalTestItemSchema,
  AdminSpecialtyItemSchema,
  type AdminAmbulanceUpdate,
  type AdminChamberUpdate,
  type AdminFacilityListItem,
  type AdminMedicalTestUpdate,
  type AdminSpecialtyUpdate,
} from "@arogdisha/contracts"
import {
  envelopeOf,
  paginatedEnvelopeOf,
  paginatedQuery,
} from "./admin-envelope"
import type { createApiClient } from "./client"

type Request = ReturnType<typeof createApiClient>["request"]

interface ListOptions {
  page?: number
  limit?: number
  q?: string
  publicationStatus?: "DRAFT" | "PUBLISHED" | "ARCHIVED"
  verificationStatus?:
    "PENDING" | "VERIFIED" | "NEEDS_REVERIFICATION" | "REJECTED"
}

export type AdminDoctorListOptions = ListOptions & { specialtyId?: string }
export type AdminFacilityListOptions = ListOptions & {
  facilityType?: AdminFacilityListItem["facilityType"]
  upazila?: string
}
export type AdminAmbulanceListOptions = ListOptions & {
  upazila?: string
  vehicleType?: string
}

const path = (base: string, id: string) =>
  `/api/v1/admin/${base}/${encodeURIComponent(id)}`

function listPath(base: string, options: ListOptions) {
  const { page = 1, limit = 20, ...filters } = options
  return `/api/v1/admin/${base}?${paginatedQuery(
    page,
    limit,
    filters as Record<string, string | undefined>,
  )}`
}

export function createAdminDirectoryEndpoints(request: Request) {
  return {
    listDoctors: (options: AdminDoctorListOptions = {}) =>
      request(
        listPath("doctors", options),
        paginatedEnvelopeOf(AdminDoctorListItemSchema),
      ),

    getDoctor: (id: string) =>
      request(path("doctors", id), envelopeOf(AdminDoctorDetailSchema)),

    listFacilities: (options: AdminFacilityListOptions = {}) =>
      request(
        listPath("facilities", options),
        paginatedEnvelopeOf(AdminFacilityListItemSchema),
      ),

    getFacility: (id: string) =>
      request(path("facilities", id), envelopeOf(AdminFacilityDetailSchema)),

    listAmbulances: (options: AdminAmbulanceListOptions = {}) =>
      request(
        listPath("ambulances", options),
        paginatedEnvelopeOf(AdminAmbulanceItemSchema),
      ),

    getAmbulance: (id: string) =>
      request(path("ambulances", id), envelopeOf(AdminAmbulanceItemSchema)),

    updateAmbulance: (id: string, body: AdminAmbulanceUpdate) =>
      request(path("ambulances", id), envelopeOf(AdminAmbulanceItemSchema), {
        method: "PATCH",
        body,
      }),

    archiveAmbulance: (id: string) =>
      request(path("ambulances", id), envelopeOf(AdminArchiveResultSchema), {
        method: "DELETE",
      }),

    updateChamber: (id: string, body: AdminChamberUpdate) =>
      request(path("chambers", id), envelopeOf(AdminChamberItemSchema), {
        method: "PATCH",
        body,
      }),

    deactivateChamber: (id: string) =>
      request(
        path("chambers", id),
        envelopeOf(AdminChamberDeactivateResultSchema),
        { method: "DELETE" },
      ),

    getSpecialty: (id: string) =>
      request(path("specialties", id), envelopeOf(AdminSpecialtyItemSchema)),

    updateSpecialty: (id: string, body: AdminSpecialtyUpdate) =>
      request(path("specialties", id), envelopeOf(AdminSpecialtyItemSchema), {
        method: "PATCH",
        body,
      }),

    getMedicalTest: (id: string) =>
      request(path("tests", id), envelopeOf(AdminMedicalTestItemSchema)),

    updateMedicalTest: (id: string, body: AdminMedicalTestUpdate) =>
      request(path("tests", id), envelopeOf(AdminMedicalTestItemSchema), {
        method: "PATCH",
        body,
      }),
  }
}
