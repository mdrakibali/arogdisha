import { z } from "zod"

import { WeekdaySchema } from "../constants/weekday.constant"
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

/**
 * A waiting change to a chamber, as every visitor may see it. `slots` is null
 * when the change holds text or a number that a moderator must read first.
 */
export const ChamberProposalSchema = z
  .object({
    id: z.string().min(1),
    version: z.number().int().positive(),
    chamberId: z.string().min(1),
    slots: z
      .array(
        z
          .object({
            weekday: WeekdaySchema,
            startTimeDhaka: z.string(),
            endTimeDhaka: z.string(),
            isActive: z.boolean(),
          })
          .strict(),
      )
      .nullable(),
    agreed: z.number().int().nonnegative(),
    needed: z.number().int().positive(),
  })
  .strict()

export const ChamberProposalQuerySchema = z
  .object({ doctorId: z.uuid() })
  .strict()

export const ProposalVoteInputSchema = z
  .object({
    agrees: z.boolean(),
    expectedVersion: z.number().int().positive(),
  })
  .strict()

export const ProposalVoteResultSchema = z
  .object({ published: z.boolean(), agreed: z.number().int().nonnegative() })
  .strict()
