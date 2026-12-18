import { ThakurgaonUpazilaSlugSchema } from "@arogdisha/contracts"
import { z } from "zod"

export const AmbulanceListQuerySchema = z.object({
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  vehicleType: z.string().trim().max(60).optional(),
  coverageArea: z.string().trim().max(120).optional(),
  q: z.string().trim().max(120).optional(),
  sort: z.enum(["name", "fare", "verified"]).optional(),
  order: z.enum(["asc", "desc"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export type AmbulanceListQuery = z.infer<typeof AmbulanceListQuerySchema>
