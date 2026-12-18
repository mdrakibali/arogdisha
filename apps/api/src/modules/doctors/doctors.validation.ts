import {
  ThakurgaonUpazilaSlugSchema,
  WeekdaySchema,
} from "@arogdisha/contracts"
import { z } from "@hono/zod-openapi"

export const doctorListQuerySchema = z.object({
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  specialty: z.string().trim().min(1).optional(),
  facilityId: z.uuid().optional(),
  day: WeekdaySchema.optional(),
  q: z.string().trim().max(120).optional(),
  sort: z.enum(["name", "createdAt"]).default("name"),
  order: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export type DoctorListQuery = z.infer<typeof doctorListQuerySchema>
