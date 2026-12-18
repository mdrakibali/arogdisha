import { ThakurgaonUpazilaSlugSchema } from "@arogdisha/contracts"
import { z } from "@hono/zod-openapi"

export const testListQuerySchema = z.object({
  category: z.enum(["blood", "imaging", "other"]).optional(),
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  q: z.string().trim().max(120).optional(),
  sort: z.enum(["name", "category"]).default("name"),
  order: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const testPricesQuerySchema = z.object({
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  facilityId: z.uuid().optional(),
  sort: z.enum(["price", "facility"]).default("price"),
  order: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export type TestListQuery = z.infer<typeof testListQuerySchema>
export type TestPricesQuery = z.infer<typeof testPricesQuerySchema>
