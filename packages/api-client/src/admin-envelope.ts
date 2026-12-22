import { PaginationMetaSchema } from "@arogdisha/contracts"
import { z } from "zod"

export function envelopeOf<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
    meta: z.object({ requestId: z.string().optional() }).optional(),
  })
}

export function paginatedEnvelopeOf<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: z.array(itemSchema),
    meta: PaginationMetaSchema.extend({ requestId: z.string().optional() }),
  })
}

export function paginatedQuery(
  page: number,
  limit: number,
  filters: Record<string, string | undefined>,
) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) query.set(key, value)
  }
  return query
}
