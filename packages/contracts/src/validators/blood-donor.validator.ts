import { z } from "zod"

import { BLOOD_GROUPS } from "../constants/blood.constant"

const BENGALI_ZERO = "০".charCodeAt(0)

export const latinDigits = (value: string) =>
  value.replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - BENGALI_ZERO))

/** Accepts "০১৭১২-৩৪৫৬৭৮" and "+8801712345678" and keeps "01712345678". */
export const MobileNumberSchema = z
  .string()
  .transform((value) =>
    latinDigits(value)
      .replace(/[\s-]/g, "")
      .replace(/^(?:\+?88)(?=01)/, ""),
  )
  .pipe(
    z
      .string()
      .regex(/^01[3-9]\d{8}$/, "১১ সংখ্যার মোবাইল নম্বর দিন, যেমন ০১৭১২৩৪৫৬৭৮।"),
  )

export const BloodGroupSchema = z.enum(BLOOD_GROUPS, "রক্তের গ্রুপ বেছে নিন।")

const todayInDhaka = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" })

export const BloodDonorInputSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, "আপনার নাম লিখুন।")
      .max(60, "নাম ৬০ অক্ষরের মধ্যে লিখুন।"),
    bloodGroup: BloodGroupSchema,
    upazilaSlug: z.string().min(1, "উপজেলা বেছে নিন।"),
    phone: MobileNumberSchema,
    lastDonatedOn: z.iso
      .date("সঠিক তারিখ দিন।")
      .refine(
        (date) => date <= todayInDhaka(),
        "আজকের পরের তারিখ দেওয়া যাবে না।",
      )
      .nullable(),
    isAvailable: z.boolean(),
  })
  .strict()

export const MyBloodDonorSchema = z
  .object({
    displayName: z.string(),
    bloodGroup: BloodGroupSchema,
    upazilaSlug: z.string(),
    phone: z.string(),
    lastDonatedOn: z.iso.date().nullable(),
    isAvailable: z.boolean(),
  })
  .strict()

/** What everyone sees. The phone number is never part of it. */
export const PublicBloodDonorSchema = z
  .object({
    id: z.uuid(),
    displayName: z.string(),
    bloodGroup: BloodGroupSchema,
    upazilaName: z.string(),
    /** The day the usual gap ends. Null when the donor can give now. */
    readyOn: z.iso.date().nullable(),
  })
  .strict()

export const BloodDonorQuerySchema = z.object({
  bloodGroup: BloodGroupSchema.optional(),
  upazila: z.string().min(1).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
})

export const BloodDonorContactSchema = z.object({ phone: z.string() }).strict()
