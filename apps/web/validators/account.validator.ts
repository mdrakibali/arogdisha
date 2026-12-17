import { z } from "zod"

export const accountProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, { message: "অনুগ্রহ করে অন্তত ২ অক্ষরের নাম লিখুন।" }),
})

