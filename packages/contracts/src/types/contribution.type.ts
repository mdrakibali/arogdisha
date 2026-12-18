import type { z } from "zod"

import type {
  ContributionStatusSchema,
  ContributionSummarySchema,
} from "../validators/contribution.validator"

export type ContributionStatus = z.infer<typeof ContributionStatusSchema>
export type ContributionSummary = z.infer<typeof ContributionSummarySchema>

