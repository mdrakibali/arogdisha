import {
  ThakurgaonUpazilaSchema,
  ThakurgaonUpazilaSlugSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

export const SearchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(1, "অনুসন্ধানের জন্য অন্তত একটি অক্ষর লিখুন।")
    .max(100, "অনুসন্ধানের লেখা ১০০ অক্ষরের মধ্যে হতে হবে।"),
  type: z
    .enum([
      "hospital",
      "clinic_diagnostic",
      "doctor",
      "test",
      "blood_bank",
      "pharmacy",
      "ambulance",
      "emergency",
    ])
    .optional(),
  upazila: z
    .union([
      ThakurgaonUpazilaSlugSchema,
      ThakurgaonUpazilaSchema.transform(
        (name) =>
          (
            ({
              "Thakurgaon Sadar": "sadar",
              Pirganj: "pirganj",
              Ranisankail: "ranisankail",
              Baliadangi: "baliadangi",
              Haripur: "haripur",
            }) as const
          )[name],
      ),
    ])
    .optional(),
  limit: z.coerce.number().int().min(1).max(30).default(10),
})

export type SearchQuery = z.infer<typeof SearchQuerySchema>
