import { z } from "zod"

import { DEFAULT_PAGE_SIZE } from "../constants/pagination.constant"
import { WeekdaySchema } from "../constants/weekday.constant"
import {
  AdminAmbulanceInputSchema,
  AdminChamberInputSchema,
  AdminChamberSlotInputSchema,
  AdminMedicalTestInputSchema,
  AdminSpecialtyInputSchema,
} from "./admin-directory.validator"
import { requiredText } from "./admin-text.validator"
import {
  PublicationStatusSchema,
  VerificationStatusSchema,
} from "./common.validator"
import { ThakurgaonUpazilaSlugSchema } from "./facility.validator"

const isoDateTime = z.iso.datetime()
const nonEmptyUpdate = {
  message: "অন্তত একটি ক্ষেত্র প্রদান করুন।",
} as const
const hasAnyKey = (value: object) => Object.keys(value).length > 0

export const AdminFacilityTypeFilterSchema = z.enum([
  "hospital",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
])

const listQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_PAGE_SIZE),
  q: z.string().trim().max(120).optional(),
  publicationStatus: PublicationStatusSchema.optional(),
}

export const AdminCatalogSearchQuerySchema = z.object({
  page: listQuery.page,
  limit: listQuery.limit,
  q: listQuery.q,
})

export const AdminDoctorListQuerySchema = z.object({
  ...listQuery,
  specialtyId: z.uuid().optional(),
  slug: z.string().trim().min(1).max(160).optional(),
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  verificationStatus: VerificationStatusSchema.optional(),
})

export const AdminFacilityListQuerySchema = z.object({
  ...listQuery,
  facilityType: AdminFacilityTypeFilterSchema.optional(),
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  verificationStatus: VerificationStatusSchema.optional(),
})

export const AdminAmbulanceListQuerySchema = z.object({
  ...listQuery,
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  vehicleType: z.string().trim().max(80).optional(),
  verificationStatus: VerificationStatusSchema.optional(),
})

export const AdminArchiveInputSchema = z.strictObject({
  reason: requiredText(
    400,
    "কারণ অন্তত ৩ অক্ষরে লিখুন, অথবা খালি রাখুন।",
    3,
  ).optional(),
})

export const AdminArchiveResultSchema = z
  .object({ id: z.uuid(), archived: z.boolean() })
  .strict()

export const AdminSpecialtyRefSchema = z
  .object({ id: z.uuid(), slug: z.string(), name: z.string() })
  .strict()

export const AdminSpecialtyItemSchema = AdminSpecialtyRefSchema.extend({
  iconName: z.string().nullable(),
  description: z.string().nullable(),
}).strict()

export const AdminSpecialtyUpdateSchema = AdminSpecialtyInputSchema.partial()
  .strict()
  .refine(hasAnyKey, nonEmptyUpdate)

export const AdminMedicalTestItemSchema = z
  .object({
    id: z.uuid(),
    slug: z.string(),
    category: z.enum(["blood", "imaging", "other"]),
    name: z.string(),
    shortName: z.string().nullable(),
    keywords: z.array(z.string()).nullable(),
  })
  .strict()

export const AdminMedicalTestUpdateSchema =
  AdminMedicalTestInputSchema.partial()
    .strict()
    .refine(hasAnyKey, nonEmptyUpdate)

export const AdminChamberSlotItemSchema = z
  .object({
    id: z.uuid(),
    weekday: WeekdaySchema,
    startTimeDhaka: z.string(),
    endTimeDhaka: z.string(),
    isActive: z.boolean(),
  })
  .strict()

export const AdminChamberItemSchema = z
  .object({
    id: z.uuid(),
    doctorId: z.uuid(),
    facilityId: z.uuid().nullable(),
    facilityName: z.string().nullable(),
    chamberName: z.string(),
    upazilaId: z.uuid(),
    upazilaSlug: z.string(),
    upazilaName: z.string(),
    address: z.string().nullable(),
    serialPhone: z.string().nullable(),
    visitFeeBdt: z.string().nullable(),
    isPrimary: z.boolean(),
    isActive: z.boolean(),
    sourceId: z.uuid().nullable(),
    lastVerifiedAt: isoDateTime.nullable(),
    version: z.number().int().positive(),
    createdAt: isoDateTime,
    updatedAt: isoDateTime,
    slots: z.array(AdminChamberSlotItemSchema),
  })
  .strict()

export const AdminChamberUpdateSchema = AdminChamberInputSchema.omit({
  doctorId: true,
})
  .partial()
  .extend({
    isPrimary: z.boolean().optional(),
    isActive: z.boolean().optional(),
    slots: z.array(AdminChamberSlotInputSchema).max(21).optional(),
    expectedVersion: z.number().int().positive().optional(),
  })
  .strict()
  .refine(hasAnyKey, nonEmptyUpdate)

export const AdminChamberDeactivateResultSchema = z
  .object({ id: z.uuid(), deactivated: z.literal(true) })
  .strict()

export const AdminDoctorListItemSchema = z
  .object({
    id: z.uuid(),
    slug: z.string(),
    fullName: z.string(),
    degrees: z.string(),
    bmdcRegistration: z.string().nullable(),
    workplace: z.string().nullable(),
    photoFileId: z.uuid().nullable(),
    imageAlt: z.string().nullable(),
    publicationStatus: PublicationStatusSchema,
    verificationStatus: VerificationStatusSchema,
    version: z.number().int().positive(),
    createdAt: isoDateTime,
    updatedAt: isoDateTime,
    specialties: z.array(AdminSpecialtyRefSchema),
    activeChamberCount: z.number().int().nonnegative(),
  })
  .strict()

export const AdminDoctorDetailSchema = AdminDoctorListItemSchema.extend({
  chambers: z.array(AdminChamberItemSchema),
}).strict()

export const AdminFacilityListItemSchema = z
  .object({
    id: z.uuid(),
    slug: z.string(),
    facilityType: AdminFacilityTypeFilterSchema,
    name: z.string(),
    upazilaId: z.uuid(),
    upazilaSlug: z.string(),
    upazilaName: z.string(),
    phonePrimary: z.string().nullable(),
    phoneSecondary: z.string().nullable(),
    email: z.string().nullable(),
    overview: z.string().nullable(),
    openingHours: z.string().nullable(),
    photoFileId: z.uuid().nullable(),
    imageAlt: z.string().nullable(),
    dghsCode: z.string().nullable(),
    licenseNo: z.string().nullable(),
    isPrimary: z.boolean(),
    publicationStatus: PublicationStatusSchema,
    verificationStatus: VerificationStatusSchema,
    sourceId: z.uuid().nullable(),
    lastVerifiedAt: isoDateTime.nullable(),
    version: z.number().int().positive(),
    createdAt: isoDateTime,
    updatedAt: isoDateTime,
  })
  .strict()

export const AdminFacilityLocationSchema = z
  .object({
    address: z.string(),
    latitude: z.string().nullable(),
    longitude: z.string().nullable(),
    googleMapsUrl: z.string().nullable(),
  })
  .strict()

export const AdminFacilityServiceItemSchema = z
  .object({ id: z.uuid(), serviceKey: z.string(), label: z.string() })
  .strict()

export const AdminFacilityDetailSchema = AdminFacilityListItemSchema.extend({
  location: AdminFacilityLocationSchema.nullable(),
  services: z.array(AdminFacilityServiceItemSchema),
}).strict()

export const AdminAmbulanceItemSchema = z
  .object({
    id: z.uuid(),
    slug: z.string(),
    name: z.string(),
    upazilaId: z.uuid(),
    upazilaSlug: z.string(),
    upazilaName: z.string(),
    address: z.string().nullable(),
    phonePrimary: z.string().nullable(),
    phoneSecondary: z.string().nullable(),
    vehicleType: z.string().nullable(),
    coverageArea: z.string().nullable(),
    publishedFareBdt: z.string().nullable(),
    publicationStatus: PublicationStatusSchema,
    verificationStatus: VerificationStatusSchema,
    sourceId: z.uuid().nullable(),
    lastVerifiedAt: isoDateTime.nullable(),
    createdAt: isoDateTime,
    updatedAt: isoDateTime,
  })
  .strict()

export const AdminAmbulanceUpdateSchema = AdminAmbulanceInputSchema.partial()
  .extend({ publicationStatus: PublicationStatusSchema.optional() })
  .strict()
  .refine(hasAnyKey, nonEmptyUpdate)
