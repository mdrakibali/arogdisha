import { z } from "zod"

import { ThakurgaonUpazilaSlugSchema } from "@arogdisha/contracts"

const requiredText = (message: string, min = 2) =>
  z.string().trim().min(min, { message })

const baseSourceAndConsent = {
  sourceText: requiredText("অনুগ্রহ করে তথ্যের উৎস / প্রমাণ উল্লেখ করুন।", 5),
  consent: z.literal("on", {
    message: "জমা দেওয়ার আগে সম্মতি চেকবক্সে টিক দিন।",
  }),
}

export const doctorContributeSchema = z.object({
  doctorName: requiredText("অনুগ্রহ করে ডাক্তারের পূর্ণ নাম লিখুন।"),
  bmdcNumber: z.string().trim().optional(),
  specialty: requiredText("অনুগ্রহ করে বিশেষজ্ঞ বিভাগ নির্বাচন করুন।", 1),
  degrees: z.string().trim().optional(),
  designation: z.string().trim().optional(),
  photoSource: z.string().trim().optional(),
  ...baseSourceAndConsent,
})

export const facilityContributeSchema = z.object({
  name: requiredText("অনুগ্রহ করে প্রতিষ্ঠানের নাম লিখুন।"),
  serviceType: requiredText("অনুগ্রহ করে সেবার ধরন নির্বাচন করুন।", 1),
  licenseNumber: z.string().trim().optional(),
  upazila: ThakurgaonUpazilaSlugSchema,
  address: z.string().trim().optional(),
  contactAndHours: z.string().trim().optional(),
  mapsUrl: z.string().trim().optional(),
  photoSource: z.string().trim().optional(),
  ...baseSourceAndConsent,
})

export const pharmacyContributeSchema = facilityContributeSchema.extend({
  dgdaLicense: z.string().trim().optional(),
  weeklyHours: z.string().trim().optional(),
})

export const ambulanceContributeSchema = facilityContributeSchema.extend({
  coverageArea: z.string().trim().optional(),
  publishedFareOrContact: z.string().trim().optional(),
})
