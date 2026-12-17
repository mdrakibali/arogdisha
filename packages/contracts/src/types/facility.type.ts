import type { z } from "zod"

import type {
  FacilityDirectoryResponseSchema,
  FacilitySummarySchema,
  FacilityTypeSchema,
  ThakurgaonUpazilaSchema,
} from "../validators/facility.validator"

export type FacilityType = z.infer<typeof FacilityTypeSchema>
export type ThakurgaonUpazila = z.infer<typeof ThakurgaonUpazilaSchema>
export type FacilitySummary = z.infer<typeof FacilitySummarySchema>
export type FacilityDirectoryResponse = z.infer<
  typeof FacilityDirectoryResponseSchema
>
