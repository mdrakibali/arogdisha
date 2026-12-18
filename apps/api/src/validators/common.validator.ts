import { ThakurgaonUpazilaSlugSchema } from "@arogdisha/contracts"
import { z } from "@hono/zod-openapi"

export const uuidParamSchema = z.object({
  id: z.uuid({ error: "সঠিক আইডি (UUID) প্রদান করুন।" }),
})

export const slugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, { error: "স্লাগ খালি হতে পারবে না।" })
    .regex(/^[a-z0-9-]+$/, {
      error: "স্লাগে শুধুমাত্র ছোট হাতের অক্ষর, সংখ্যা ও হাইফেন থাকতে পারবে।",
    }),
})

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const upazilaQuerySchema = z.object({
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  q: z.string().trim().max(120).optional(),
})
