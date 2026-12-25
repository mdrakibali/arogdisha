import { z } from "zod"

import { WeekdaySchema } from "../constants/weekday.constant"
import {
  GoogleMapsUrlSchema,
  PublicationStatusSchema,
  VerificationStatusSchema,
} from "./common.validator"
import { ThakurgaonUpazilaSlugSchema } from "./facility.validator"

const AdminFacilityTypeSchema = z.enum([
  "hospital",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
])

const bdtNumericStringSchema = z
  .string()
  .regex(/^0*\d{1,10}(\.\d{1,2})?$/, "সঠিক টাকা পরিমাণ দিন (ঋণাত্মক নয়)।")
  .nullable()
  .optional()

export const AdminSpecialtyInputSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    iconName: z.string().trim().max(60).nullable().optional(),
    description: z.string().trim().max(300).nullable().optional(),
  })
  .strict()

const specialtyIdsSchema = z.array(z.uuid()).max(10)

export const AdminDoctorInputSchema = z
  .object({
    fullName: z.string().trim().min(2).max(160),
    degrees: z.string().trim().min(2).max(200),
    bmdcRegistration: z.string().trim().max(60).nullable().optional(),
    workplace: z.string().trim().max(200).nullable().optional(),
    sourceId: z.uuid().nullable().optional(),
    specialtyIds: specialtyIdsSchema.default([]),
    publicationStatus: PublicationStatusSchema.default("DRAFT"),
    photoFileId: z.uuid().nullable().optional(),
    imageAlt: z.string().trim().max(160).nullable().optional(),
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
    chamberName: z.string().trim().min(2).max(160),
    upazilaSlug: ThakurgaonUpazilaSlugSchema,
    address: z.string().trim().max(250).nullable().optional(),
    serialPhone: z.string().trim().max(30).nullable().optional(),
    visitFeeBdt: bdtNumericStringSchema,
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
    name: z.string().trim().min(2).max(180),
    upazilaSlug: ThakurgaonUpazilaSlugSchema,
    address: z.string().trim().max(250).nullable().optional(),
    googleMapsUrl: GoogleMapsUrlSchema.nullable().optional(),
    phonePrimary: z.string().trim().max(30).nullable().optional(),
    phoneSecondary: z.string().trim().max(30).nullable().optional(),
    email: z.email().nullable().optional(),
    overview: z.string().trim().max(2000).nullable().optional(),
    openingHours: z.string().trim().max(200).nullable().optional(),
    dghsCode: z.string().trim().max(60).nullable().optional(),
    licenseNo: z.string().trim().max(80).nullable().optional(),
    photoFileId: z.uuid().nullable().optional(),
    imageAlt: z.string().trim().max(160).nullable().optional(),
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
    category: z.enum(["blood", "imaging", "other"]),
    name: z.string().trim().min(2).max(160),
    shortName: z.string().trim().max(60).nullable().optional(),
    keywords: z.array(z.string().trim().max(60)).max(20).optional(),
  })
  .strict()

export const AdminTestPriceUpsertSchema = z
  .object({
    facilityId: z.uuid(),
    testId: z.uuid(),
    priceBdt: bdtNumericStringSchema,
    method: z.string().trim().max(120).nullable().optional(),
    unit: z.string().trim().max(60).nullable().optional(),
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
    name: z.string().trim().min(2).max(160),
    upazilaSlug: ThakurgaonUpazilaSlugSchema,
    address: z.string().trim().max(250).nullable().optional(),
    phonePrimary: z.string().trim().max(30).nullable().optional(),
    phoneSecondary: z.string().trim().max(30).nullable().optional(),
    vehicleType: z.string().trim().max(80).nullable().optional(),
    coverageArea: z.string().trim().max(160).nullable().optional(),
    publishedFareBdt: bdtNumericStringSchema,
    publicationStatus: PublicationStatusSchema.default("DRAFT"),
    sourceId: z.uuid().nullable().optional(),
  })
  .strict()

export const AdminEmergencyContactInputSchema = z
  .object({
    upazilaSlug: ThakurgaonUpazilaSlugSchema.nullable().optional(),
    title: z.string().trim().min(2).max(160),
    phone: z.string().trim().min(3).max(30),
    category: z.string().trim().min(2).max(60),
    is247: z.boolean().default(true),
    sourceId: z.uuid().nullable().optional(),
  })
  .strict()
