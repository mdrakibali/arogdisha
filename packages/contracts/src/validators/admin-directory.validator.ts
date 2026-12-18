import { z } from "zod"

import { WeekdaySchema } from "../constants/weekday.constant"
import { PublicationStatusSchema } from "./common.validator"
import { ThakurgaonUpazilaSlugSchema } from "./facility.validator"

const AdminFacilityTypeSchema = z.enum([
  "hospital",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
])

const bdtNumericStringSchema = z
  .string()
  .regex(/^\d+(\.\d{1,2})?$/, "সঠিক টাকা পরিমাণ দিন (ঋণাত্মক নয়)।")
  .nullable()
  .optional()

export const AdminSpecialtyInputSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    iconName: z.string().trim().max(60).nullable().optional(),
    description: z.string().trim().max(300).nullable().optional(),
  })
  .strict()

export const AdminDoctorInputSchema = z
  .object({
    fullName: z.string().trim().min(2).max(160),
    degrees: z.string().trim().min(2).max(200),
    bmdcRegistration: z.string().trim().max(60).nullable().optional(),
    workplace: z.string().trim().max(200).nullable().optional(),
    specialtyIds: z.array(z.uuid()).max(10).default([]),
    publicationStatus: PublicationStatusSchema.default("DRAFT"),
    photoFileId: z.uuid().nullable().optional(),
    imageAlt: z.string().trim().max(160).nullable().optional(),
  })
  .strict()

export const AdminDoctorUpdateSchema = AdminDoctorInputSchema.partial().strict()

export const AdminChamberSlotInputSchema = z
  .object({
    weekday: WeekdaySchema,
    startTimeDhaka: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    endTimeDhaka: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    isActive: z.boolean().default(true),
  })
  .strict()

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

export const AdminFacilityInputSchema = z
  .object({
    facilityType: AdminFacilityTypeSchema,
    name: z.string().trim().min(2).max(180),
    upazilaSlug: ThakurgaonUpazilaSlugSchema,
    address: z.string().trim().max(250).nullable().optional(),
    googleMapsUrl: z
      .url()
      .refine((v) => /^https?:\/\//i.test(v))
      .nullable()
      .optional(),
    phonePrimary: z.string().trim().max(30).nullable().optional(),
    phoneSecondary: z.string().trim().max(30).nullable().optional(),
    email: z.email().nullable().optional(),
    overview: z.string().trim().max(2000).nullable().optional(),
    openingHours: z.string().trim().max(200).nullable().optional(),
    dghsCode: z.string().trim().max(60).nullable().optional(),
    licenseNo: z.string().trim().max(80).nullable().optional(),
    publicationStatus: PublicationStatusSchema.default("DRAFT"),
    sourceId: z.uuid().nullable().optional(),
  })
  .strict()

export const AdminFacilityUpdateSchema =
  AdminFacilityInputSchema.omit({ facilityType: true }).partial().strict()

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
