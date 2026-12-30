import { z } from "zod"

import { WeekdaySchema } from "../constants/weekday.constant"
import {
  bdtAmountSchema,
  optionalText,
  requiredText,
  upazilaSlugSchema,
} from "./admin-text.validator"
import {
  GoogleMapsUrlSchema,
  PublicationStatusSchema,
  VerificationStatusSchema,
} from "./common.validator"

const AdminFacilityTypeSchema = z.enum([
  "hospital",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
])

const mapsUrlSchema = z
  .string()
  .refine(
    (value) => GoogleMapsUrlSchema.safeParse(value).success,
    "Google Maps থেকে কপি করা পুরো লিংক দিন (https দিয়ে শুরু)।",
  )

export const AdminSpecialtyInputSchema = z
  .object({
    name: requiredText(120, "বিশেষজ্ঞতার নাম লিখুন।"),
    iconName: optionalText(60).optional(),
    description: optionalText(300).optional(),
  })
  .strict()

const specialtyIdsSchema = z.array(z.uuid()).max(10)

export const AdminDoctorInputSchema = z
  .object({
    fullName: requiredText(160, "ডাক্তারের পূর্ণ নাম লিখুন।"),
    degrees: requiredText(200, "ডিগ্রি লিখুন, যেমন: এমবিবিএস।"),
    bmdcRegistration: optionalText(60).optional(),
    workplace: optionalText(200).optional(),
    sourceId: z.uuid().nullable().optional(),
    specialtyIds: specialtyIdsSchema.default([]),
    publicationStatus: PublicationStatusSchema.default("DRAFT"),
    photoFileId: z.uuid().nullable().optional(),
    imageAlt: optionalText(160).optional(),
  })
  .strict()

export const AdminDoctorUpdateSchema = AdminDoctorInputSchema.partial()
  .extend({
    specialtyIds: specialtyIdsSchema.optional(),
    publicationStatus: PublicationStatusSchema.optional(),
    expectedVersion: z.number().int().positive().optional(),
  })
  .strict()

const chamberTimeSchema = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/, "শুরু ও শেষের সময় দুটিই দিন।")

export const AdminChamberSlotInputSchema = z
  .object({
    weekday: z.enum(WeekdaySchema.options, "সময় দিলে অন্তত একটি দিন বাছুন।"),
    startTimeDhaka: chamberTimeSchema,
    endTimeDhaka: chamberTimeSchema,
    isActive: z.boolean().default(true),
  })
  .strict()
  .refine(
    ({ startTimeDhaka, endTimeDhaka }) =>
      endTimeDhaka.padEnd(8, ":00") > startTimeDhaka.padEnd(8, ":00"),
    { path: ["endTimeDhaka"], message: "শেষ সময় শুরুর সময়ের পরে হতে হবে।" },
  )

export function findOverlappingChamberSlotDay(
  slots: readonly {
    weekday: string
    startTimeDhaka: string
    endTimeDhaka: string
    isActive?: boolean
  }[],
) {
  const byDay = new Map<string, { start: string; end: string }[]>()
  for (const slot of slots) {
    if (slot.isActive === false) continue
    const start = slot.startTimeDhaka.padEnd(8, ":00")
    const end = slot.endTimeDhaka.padEnd(8, ":00")
    const existing = byDay.get(slot.weekday) ?? []
    if (existing.some((other) => start < other.end && other.start < end))
      return slot.weekday
    existing.push({ start, end })
    byDay.set(slot.weekday, existing)
  }
  return undefined
}

export const AdminChamberInputSchema = z
  .object({
    doctorId: z.uuid(),
    facilityId: z.uuid().nullable().optional(),
    chamberName: requiredText(160, "চেম্বারের নাম লিখুন।"),
    upazilaSlug: upazilaSlugSchema,
    address: optionalText(250).optional(),
    serialPhone: optionalText(30).optional(),
    visitFeeBdt: bdtAmountSchema.optional(),
    isPrimary: z.boolean().default(false),
    isActive: z.boolean().default(true),
    sourceId: z.uuid().nullable().optional(),
    slots: z.array(AdminChamberSlotInputSchema).max(21).default([]),
  })
  .strict()

export const AdminDoctorCreateSchema = AdminDoctorInputSchema.extend({
  chambers: z
    .array(AdminChamberInputSchema.omit({ doctorId: true }))
    .max(12)
    .optional(),
})

export const AdminFacilityInputSchema = z
  .object({
    facilityType: AdminFacilityTypeSchema,
    name: requiredText(180, "প্রতিষ্ঠানের নাম লিখুন।"),
    upazilaSlug: upazilaSlugSchema,
    address: optionalText(250).optional(),
    googleMapsUrl: mapsUrlSchema.nullable().optional(),
    phonePrimary: optionalText(30).optional(),
    phoneSecondary: optionalText(30).optional(),
    email: z
      .email("ইমেইল ঠিকভাবে লিখুন, যেমন: info@example.com")
      .nullable()
      .optional(),
    overview: optionalText(2000).optional(),
    openingHours: optionalText(200).optional(),
    dghsCode: optionalText(60).optional(),
    licenseNo: optionalText(80).optional(),
    photoFileId: z.uuid().nullable().optional(),
    imageAlt: optionalText(160).optional(),
    publicationStatus: PublicationStatusSchema.default("DRAFT"),
    sourceId: z.uuid().nullable().optional(),
  })
  .strict()

export const AdminFacilityUpdateSchema = AdminFacilityInputSchema.omit({
  facilityType: true,
})
  .partial()
  .extend({
    publicationStatus: PublicationStatusSchema.optional(),
    expectedVersion: z.number().int().positive().optional(),
  })
  .strict()

export const AdminMedicalTestInputSchema = z
  .object({
    category: z.enum(["blood", "imaging", "other"], "পরীক্ষার ধরন বেছে নিন।"),
    name: requiredText(160, "পরীক্ষার নাম লিখুন।"),
    shortName: optionalText(60).optional(),
    keywords: z.array(z.string().trim().max(60)).max(20).optional(),
  })
  .strict()

export const AdminTestPriceUpsertSchema = z
  .object({
    facilityId: z.uuid(),
    testId: z.uuid(),
    priceBdt: bdtAmountSchema.optional(),
    method: optionalText(120).optional(),
    unit: optionalText(60).optional(),
    sourceId: z.uuid(),
    expectedVersion: z.coerce.number().int().positive().optional(),
  })
  .strict()

export const AdminTestPriceRecordSchema = z
  .object({
    id: z.uuid(),
    facilityId: z.uuid(),
    testId: z.uuid(),
    method: z.string().nullable(),
    unit: z.string().nullable(),
    priceBdt: z.string().nullable(),
    sourceId: z.uuid().nullable(),
    version: z.number().int().positive(),
    verificationStatus: VerificationStatusSchema,
    lastVerifiedAt: z.iso.datetime().nullable(),
    updatedAt: z.iso.datetime(),
  })
  .strict()

export const AdminTestPriceItemSchema = AdminTestPriceRecordSchema.extend({
  facilityName: z.string(),
  testName: z.string(),
  upazila: z.string(),
  archivedAt: z.iso.datetime().nullable(),
})

export const AdminAmbulanceInputSchema = z
  .object({
    name: requiredText(160, "অ্যাম্বুলেন্স সেবার নাম লিখুন।"),
    upazilaSlug: upazilaSlugSchema,
    address: optionalText(250).optional(),
    phonePrimary: optionalText(30).optional(),
    phoneSecondary: optionalText(30).optional(),
    vehicleType: optionalText(80).optional(),
    coverageArea: optionalText(160).optional(),
    publishedFareBdt: bdtAmountSchema.optional(),
    publicationStatus: PublicationStatusSchema.default("DRAFT"),
    sourceId: z.uuid().nullable().optional(),
  })
  .strict()

export const AdminEmergencyContactInputSchema = z
  .object({
    upazilaSlug: upazilaSlugSchema.nullable().optional(),
    title: requiredText(160, "সেবার নাম লিখুন।"),
    phone: requiredText(30, "ফোন নম্বর লিখুন।", 3),
    category: requiredText(60, "সেবার ধরন বেছে নিন।"),
    is247: z.boolean().default(true),
    sourceId: z.uuid().nullable().optional(),
  })
  .strict()
