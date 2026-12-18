import { z } from "zod"

import { ContributeCategorySchema } from "./common.validator"

export const ContributionStatusSchema = z.enum([
  "DRAFT",
  "PENDING",
  "NEEDS_REVISION",
  "APPROVED",
  "REJECTED",
  "WITHDRAWN",
])

export const ContributionSummarySchema = z
  .object({
    id: z.string().min(1),
    category: ContributeCategorySchema,
    targetEntityType: z.string().nullable().optional(),
    targetEntityId: z.string().nullable().optional(),
    status: ContributionStatusSchema,
    sourceNote: z.string().nullable().optional(),
    version: z.number().int().positive(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .strict()

