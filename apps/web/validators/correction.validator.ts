import { z } from "zod"

export const correctionRequestSchema = z.object({
  targetType: z
    .string()
    .trim()
    .min(1, { message: "তথ্যের ধরন নির্বাচন করুন।" }),
  targetName: z
    .string()
    .trim()
    .min(2, { message: "প্রতিষ্ঠান, ডাক্তার বা পরীক্ষার নাম লিখুন।" }),
  fieldName: z
    .string()
    .trim()
    .min(1, { message: "কোন তথ্যটি সংশোধন করতে চান তা নির্বাচন করুন।" }),
  previousValue: z.string().trim().optional(),
  suggestedValue: z
    .string()
    .trim()
    .min(2, { message: "সঠিক তথ্যটি বিস্তারিত লিখুন।" }),
  sourceNote: z
    .string()
    .trim()
    .min(3, { message: "তথ্যের উৎস উল্লেখ করুন (যেমন: রসিদ, বোর্ড, ফোন)।" }),
})

export type CorrectionRequestInput = z.infer<typeof correctionRequestSchema>
