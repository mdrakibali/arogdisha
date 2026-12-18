import { ThakurgaonUpazilaSlugSchema } from "@arogdisha/contracts"
import { z } from "zod"

export const ListEmergencyQuerySchema = z.object({
  category: z.string().trim().min(1).max(60).optional(),
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
})
