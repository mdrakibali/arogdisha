import type { z } from "zod"

import type {
  AmbulanceListQuerySchema,
  DirectoryListQuerySchema,
  DoctorListQuerySchema,
  PaginationQuerySchema,
  TestListQuerySchema,
  TestPricesQuerySchema,
} from "../validators/directory-query.validator"
import type {
  AmbulanceFareItemSchema,
  AmbulanceSummarySchema,
  BloodBankServiceFeeItemSchema,
  ClinicChamberItemSchema,
  ClinicDetailWithServicesSchema,
  EmergencyContactItemSchema,
  FacilityServiceItemSchema,
  HomeSummarySchema,
  HospitalContactsSchema,
  HospitalDepartmentItemSchema,
  HospitalDetailSchema,
  HospitalFeeItemSchema,
  HospitalVisitorStepSchema,
  PublicFacilityDetailSchema,
  PublicFacilityListItemSchema,
  PublicLocationSchema,
  SearchResultItemSchema,
  UpazilaItemSchema,
} from "../validators/directory.validator"

export type UpazilaItem = z.infer<typeof UpazilaItemSchema>
export type PublicLocation = z.infer<typeof PublicLocationSchema>
export type FacilityServiceItem = z.infer<typeof FacilityServiceItemSchema>
export type HospitalDepartmentItem = z.infer<
  typeof HospitalDepartmentItemSchema
>
export type HospitalFeeItem = z.infer<typeof HospitalFeeItemSchema>
export type HospitalVisitorStep = z.infer<typeof HospitalVisitorStepSchema>
export type HospitalDetail = z.infer<typeof HospitalDetailSchema>
export type HospitalContacts = z.infer<typeof HospitalContactsSchema>
export type PublicFacilityListItem = z.infer<
  typeof PublicFacilityListItemSchema
>
export type PublicFacilityDetail = z.infer<typeof PublicFacilityDetailSchema>
export type ClinicDetailWithServices = z.infer<
  typeof ClinicDetailWithServicesSchema
>
export type ClinicChamberItem = z.infer<typeof ClinicChamberItemSchema>
export type SearchResultItem = z.infer<typeof SearchResultItemSchema>
export type BloodBankServiceFeeItem = z.infer<
  typeof BloodBankServiceFeeItemSchema
>
export type AmbulanceSummary = z.infer<typeof AmbulanceSummarySchema>
export type AmbulanceFareItem = z.infer<typeof AmbulanceFareItemSchema>
export type EmergencyContactItem = z.infer<typeof EmergencyContactItemSchema>
export type HomeSummary = z.infer<typeof HomeSummarySchema>

export type PaginationParams = z.input<typeof PaginationQuerySchema>
export type DirectoryListParams = z.input<typeof DirectoryListQuerySchema>
export type AmbulanceListParams = z.input<typeof AmbulanceListQuerySchema>
export type DoctorListParams = z.input<typeof DoctorListQuerySchema>
export type TestListParams = z.input<typeof TestListQuerySchema>
export type TestPricesParams = z.input<typeof TestPricesQuerySchema>

export type AmbulanceListQuery = z.output<typeof AmbulanceListQuerySchema>
export type DoctorListQuery = z.output<typeof DoctorListQuerySchema>
export type TestListQuery = z.output<typeof TestListQuerySchema>
export type TestPricesQuery = z.output<typeof TestPricesQuerySchema>
