import type { z } from "zod"

import type {
  FacilityServiceItemSchema,
  HospitalDepartmentItemSchema,
  HospitalFeeItemSchema,
  PublicFacilityDetailSchema,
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
export type PublicFacilityDetail = z.infer<typeof PublicFacilityDetailSchema>
export type SearchResultItem = z.infer<typeof SearchResultItemSchema>
