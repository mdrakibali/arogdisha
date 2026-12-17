import type { z } from "zod"

import type {
  FacilityDirectoryResponseSchema,
  FacilitySummarySchema,
} from "../validators/facility.validator"

export type FacilitySummary = z.infer<typeof FacilitySummarySchema>
export type FacilityDirectoryResponse = z.infer<
  typeof FacilityDirectoryResponseSchema
>
