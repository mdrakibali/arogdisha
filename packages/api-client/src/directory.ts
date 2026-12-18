import {
  AmbulanceFareItemSchema,
  AmbulanceSummarySchema,
  BloodBankServiceFeeItemSchema,
  ClinicChamberItemSchema,
  ClinicDetailWithServicesSchema,
  ClinicTestPriceItemSchema,
  DoctorChamberSummarySchema,
  DoctorDetailSchema,
  DoctorSummarySchema,
  EmergencyContactItemSchema,
  FacilityServiceItemSchema,
  HomeSummarySchema,
  HospitalContactsSchema,
  HospitalDepartmentItemSchema,
  HospitalDetailSchema,
  HospitalFeeItemSchema,
  MedicalTestCatalogItemSchema,
  PaginationMetaSchema,
  PublicFacilityDetailSchema,
  PublicFacilityListItemSchema,
  SearchResultItemSchema,
  SpecialtyItemSchema,
  TestPriceComparisonRowSchema,
  UpazilaItemSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import { createApiClient, type ApiClientConfig } from "./client"

function envelopeOf<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
    meta: z
      .object({
        requestId: z.string().optional(),
      })
      .optional(),
  })
}

function paginatedEnvelopeOf<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: z.array(itemSchema),
    meta: PaginationMetaSchema.extend({
      requestId: z.string().optional(),
    }),
  })
}

function buildQuery(
  params?: Record<string, string | number | undefined>,
): string {
  if (!params) return ""
  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value))
    }
  }
  const qs = searchParams.toString()
  return qs ? `?${qs}` : ""
}

export interface DirectoryListParams {
  page?: number
  limit?: number
  /** Free-text query; the API names this parameter `q`. */
  q?: string
  sort?: string
  order?: "asc" | "desc"
  upazila?: string
}

export interface DoctorListParams extends DirectoryListParams {
  specialty?: string
  facilityId?: string
  /** Weekday filter; the API names this parameter `day`. */
  day?: string
}

export interface TestListParams extends DirectoryListParams {
  category?: string
}

export function createDirectoryClient(config: ApiClientConfig) {
  const { request } = createApiClient(config)

  return {
    getUpazilas: () =>
      request("/api/v1/upazilas", envelopeOf(z.array(UpazilaItemSchema))),

    getSpecialties: () =>
      request("/api/v1/specialties", envelopeOf(z.array(SpecialtyItemSchema))),

    getHospital: () =>
      request("/api/v1/hospital", envelopeOf(HospitalDetailSchema)),

    getHospitalDepartments: () =>
      request(
        "/api/v1/hospital/departments",
        envelopeOf(z.array(HospitalDepartmentItemSchema)),
      ),

    getHospitalServices: () =>
      request(
        "/api/v1/hospital/services",
        envelopeOf(z.array(FacilityServiceItemSchema)),
      ),

    getHospitalFees: () =>
      request(
        "/api/v1/hospital/fees",
        envelopeOf(z.array(HospitalFeeItemSchema)),
      ),

    getHospitalContacts: () =>
      request("/api/v1/hospital/contacts", envelopeOf(HospitalContactsSchema)),

    getHospitalDoctors: (params?: { page?: number; limit?: number }) =>
      request(
        `/api/v1/hospital/doctors${buildQuery(params)}`,
        paginatedEnvelopeOf(DoctorSummarySchema),
      ),

    getDoctors: (params?: DoctorListParams) =>
      request(
        `/api/v1/doctors${buildQuery({ ...params })}`,
        paginatedEnvelopeOf(DoctorSummarySchema),
      ),

    getDoctorBySlug: (slug: string) =>
      request(
        `/api/v1/doctors/${encodeURIComponent(slug)}`,
        envelopeOf(DoctorDetailSchema),
      ),

    getDoctorChambers: (id: string) =>
      request(
        `/api/v1/doctors/${encodeURIComponent(id)}/chambers`,
        envelopeOf(z.array(DoctorChamberSummarySchema)),
      ),

    getClinics: (params?: DirectoryListParams) =>
      request(
        `/api/v1/clinics${buildQuery({ ...params })}`,
        paginatedEnvelopeOf(PublicFacilityListItemSchema),
      ),

    getClinicBySlug: (slug: string) =>
      request(
        `/api/v1/clinics/${encodeURIComponent(slug)}`,
        envelopeOf(ClinicDetailWithServicesSchema),
      ),

    getClinicDoctors: (
      id: string,
      params?: { page?: number; limit?: number },
    ) =>
      request(
        `/api/v1/clinics/${encodeURIComponent(id)}/doctors${buildQuery({ ...params })}`,
        paginatedEnvelopeOf(DoctorSummarySchema),
      ),

    getClinicChambers: (id: string) =>
      request(
        `/api/v1/clinics/${encodeURIComponent(id)}/chambers`,
        envelopeOf(z.array(ClinicChamberItemSchema)),
      ),

    getClinicServices: (id: string) =>
      request(
        `/api/v1/clinics/${encodeURIComponent(id)}/services`,
        envelopeOf(z.array(FacilityServiceItemSchema)),
      ),

    getClinicTests: (id: string) =>
      request(
        `/api/v1/clinics/${encodeURIComponent(id)}/tests`,
        envelopeOf(z.array(ClinicTestPriceItemSchema)),
      ),

    getTests: (params?: TestListParams) =>
      request(
        `/api/v1/tests${buildQuery({ ...params })}`,
        paginatedEnvelopeOf(MedicalTestCatalogItemSchema),
      ),

    getTestBySlug: (slug: string) =>
      request(
        `/api/v1/tests/${encodeURIComponent(slug)}`,
        envelopeOf(MedicalTestCatalogItemSchema),
      ),

    getTestPrices: (id: string, params?: DirectoryListParams) =>
      request(
        `/api/v1/tests/${encodeURIComponent(id)}/prices${buildQuery({ ...params })}`,
        paginatedEnvelopeOf(TestPriceComparisonRowSchema),
      ),

    getTestFacilities: (id: string, params?: DirectoryListParams) =>
      request(
        `/api/v1/tests/${encodeURIComponent(id)}/facilities${buildQuery({ ...params })}`,
        paginatedEnvelopeOf(TestPriceComparisonRowSchema),
      ),

    getBloodBanks: (params?: DirectoryListParams) =>
      request(
        `/api/v1/blood-banks${buildQuery({ ...params })}`,
        paginatedEnvelopeOf(PublicFacilityListItemSchema),
      ),

    getBloodBankBySlug: (slug: string) =>
      request(
        `/api/v1/blood-banks/${encodeURIComponent(slug)}`,
        envelopeOf(PublicFacilityDetailSchema),
      ),

    getBloodBankServices: (id: string) =>
      request(
        `/api/v1/blood-banks/${encodeURIComponent(id)}/services`,
        envelopeOf(z.array(FacilityServiceItemSchema)),
      ),

    getBloodBankFees: (id: string) =>
      request(
        `/api/v1/blood-banks/${encodeURIComponent(id)}/fees`,
        envelopeOf(z.array(BloodBankServiceFeeItemSchema)),
      ),

    getPharmacies: (params?: DirectoryListParams) =>
      request(
        `/api/v1/pharmacies${buildQuery({ ...params })}`,
        paginatedEnvelopeOf(PublicFacilityListItemSchema),
      ),

    getPharmacyBySlug: (slug: string) =>
      request(
        `/api/v1/pharmacies/${encodeURIComponent(slug)}`,
        envelopeOf(PublicFacilityDetailSchema),
      ),

    getPharmacyServices: (id: string) =>
      request(
        `/api/v1/pharmacies/${encodeURIComponent(id)}/services`,
        envelopeOf(z.array(FacilityServiceItemSchema)),
      ),

    getAmbulances: (
      params?: DirectoryListParams & {
        vehicleType?: string
        coverageArea?: string
      },
    ) =>
      request(
        `/api/v1/ambulances${buildQuery({ ...params })}`,
        paginatedEnvelopeOf(AmbulanceSummarySchema),
      ),

    getAmbulanceBySlug: (slug: string) =>
      request(
        `/api/v1/ambulances/${encodeURIComponent(slug)}`,
        envelopeOf(AmbulanceSummarySchema),
      ),

    getAmbulanceFares: (id: string) =>
      request(
        `/api/v1/ambulances/${encodeURIComponent(id)}/fares`,
        envelopeOf(z.array(AmbulanceFareItemSchema)),
      ),

    getEmergencyContacts: (params?: { category?: string; upazila?: string }) =>
      request(
        `/api/v1/emergency/contacts${buildQuery(params)}`,
        envelopeOf(z.array(EmergencyContactItemSchema)),
      ),

    getHomeSummary: () =>
      request("/api/v1/home", envelopeOf(HomeSummarySchema)),

    search: (params: {
      q: string
      type?:
        | "hospital"
        | "clinic_diagnostic"
        | "doctor"
        | "test"
        | "blood_bank"
        | "pharmacy"
        | "ambulance"
        | "emergency"
      upazila?: string
      limit?: number
    }) =>
      request(
        `/api/v1/search${buildQuery(params)}`,
        envelopeOf(z.array(SearchResultItemSchema)),
      ),
  }
}
