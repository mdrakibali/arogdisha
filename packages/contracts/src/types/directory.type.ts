import type { z } from "zod"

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
