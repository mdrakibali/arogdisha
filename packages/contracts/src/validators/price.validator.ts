import { z } from "zod"

export const TestPriceSchema = z
  .object({
    amount: z.number().nonnegative().nullable(),
    currency: z.literal("BDT"),
    unit: z.string().min(1).nullable(),
    source: z.string().min(1),
    lastVerifiedAt: z.iso.datetime(),
    isStale: z.boolean(),
  })
  .strict()
