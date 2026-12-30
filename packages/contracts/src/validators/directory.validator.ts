import { z } from "zod"

import {
  PublicationStatusSchema,
  VerificationStatusSchema,
} from "./common.validator"

export const UpazilaItemSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    name: z.string().min(1),
    district: z.string().min(1),
  })
  .strict()

export const PublicLocationSchema = z
  .object({
    address: z.string().min(1),
    latitude: z.string().nullable(),
    longitude: z.string().nullable(),
    googleMapsUrl: z
      .url()
      .refine((v) => /^https?:\/\//i.test(v))
      .nullable(),
  })
  .strict()

export const FacilityServiceItemSchema = z
  .object({
    id: z.string().min(1),
    serviceKey: z.string().min(1),
    label: z.string().min(1),
  })
  .strict()

export const HospitalDepartmentItemSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    floorOrBuilding: z.string().nullable(),
    opdHours: z.string().nullable(),
    sortOrder: z.number().int(),
  })
  .strict()

export const HospitalFeeItemSchema = z
  .object({
    id: z.string().min(1),
    serviceName: z.string().min(1),
    feeBdt: z.string().nullable(),
    counterLocation: z.string().nullable(),
    sourceName: z.string().nullable(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
  })
  .strict()

export const PublicFacilityListItemSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    facilityType: z.enum([
      "hospital",
      "clinic_diagnostic",
      "blood_bank",
      "pharmacy",
    ]),
    name: z.string().min(1),
    upazilaName: z.string().min(1),
    upazilaSlug: z.string().min(1),
    latitude: z.string().nullable(),
    longitude: z.string().nullable(),
    googleMapsUrl: z.string().nullable(),
    dghsCode: z.string().nullable(),
    phonePrimary: z.string().nullable(),
    verificationStatus: VerificationStatusSchema,
    source: z.string().min(1),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
    imageUrl: z.string().nullable().optional(),
    address: z.string().nullable().optional(),
    openingHours: z.string().nullable().optional(),
    doctorCount: z.number().int().nonnegative().optional(),
    testCount: z.number().int().nonnegative().optional(),
  })
  .strict()

export const PublicFacilityDetailSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    facilityType: z.enum([
      "hospital",
      "clinic_diagnostic",
      "blood_bank",
      "pharmacy",
    ]),
    name: z.string().min(1),
    overview: z.string().nullable(),
    upazilaName: z.string().min(1),
    location: PublicLocationSchema.nullable(),
    phonePrimary: z.string().nullable(),
    phoneSecondary: z.string().nullable(),
    email: z.string().nullable(),
    openingHours: z.string().nullable(),
    dghsCode: z.string().nullable(),
    licenseNo: z.string().nullable(),
    publicationStatus: PublicationStatusSchema,
    verificationStatus: VerificationStatusSchema,
    sourceName: z.string().nullable(),
    sourceUrl: z.string().nullable(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
    imageUrl: z.string().nullable().optional(),
  })
  .strict()

export const ClinicDetailWithServicesSchema = PublicFacilityDetailSchema.extend(
  {
    services: z.array(FacilityServiceItemSchema),
  },
).strict()

export const ClinicChamberItemSchema = z
  .object({
    chamberId: z.string().min(1),
    chamberName: z.string().min(1),
    serialPhone: z.string().nullable(),
    visitFeeBdt: z.string().nullable(),
    sourceName: z.string().nullable(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
    doctorId: z.string().min(1),
    doctorSlug: z.string().min(1),
    doctorName: z.string().min(1),
    degrees: z.string().min(1),
  })
  .strict()

export const ClinicTestPriceItemSchema = z
  .object({
    id: z.string().min(1),
    testId: z.string().min(1),
    testSlug: z.string().min(1),
    testName: z.string().min(1),
    category: z.enum(["blood", "imaging", "other"]),
    method: z.string().nullable(),
    unit: z.string().nullable(),
    priceBdt: z.string().nullable(),
    verificationStatus: VerificationStatusSchema,
    sourceName: z.string().nullable(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
  })
  .strict()

export const HospitalVisitorStepSchema = z
  .object({
    id: z.string().min(1),
    stepNumber: z.number().int(),
    title: z.string().min(1),
    description: z.string().min(1),
    imageAlt: z.string().nullable(),
    imageUrl: z.string().nullable().optional(),
    sortOrder: z.number().int(),
  })
  .strict()

export const HospitalDetailSchema = PublicFacilityDetailSchema.extend({
  visitorSteps: z.array(HospitalVisitorStepSchema),
}).strict()

export const HospitalContactsSchema = z
  .object({
    hospitalPhonePrimary: z.string().nullable(),
    hospitalPhoneSecondary: z.string().nullable(),
    hospitalEmail: z.string().nullable(),
    helplines: z.array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        phone: z.string().min(1),
        category: z.string().min(1),
        is247: z.boolean(),
      }),
    ),
  })
  .strict()

export const SearchResultItemSchema = z
  .object({
    id: z.string().min(1),
    entityType: z.enum([
      "hospital",
      "clinic_diagnostic",
      "doctor",
      "test",
      "blood_bank",
      "pharmacy",
      "ambulance",
      "emergency",
    ]),
    title: z.string().min(1),
    subtitle: z.string().nullable(),
    slug: z.string().min(1),
    upazila: z.string().nullable(),
  })
  .strict()

export const BloodBankServiceFeeItemSchema = z
  .object({
    id: z.string().min(1),
    serviceName: z.string().min(1),
    serviceFeeBdt: z.string().nullable(),
    sourceName: z.string().nullable(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
  })
  .strict()

export const AmbulanceSummarySchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    name: z.string().min(1),
    upazilaSlug: z.string().min(1),
    upazilaName: z.string().min(1),
    address: z.string().nullable(),
    phonePrimary: z.string().nullable(),
    phoneSecondary: z.string().nullable(),
    vehicleType: z.string().nullable(),
    coverageArea: z.string().nullable(),
    publishedFareBdt: z.string().nullable(),
    verificationStatus: VerificationStatusSchema,
    sourceName: z.string().nullable(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
  })
  .strict()

export const AmbulanceFareItemSchema = z
  .object({
    ambulanceId: z.string().min(1),
    ambulanceName: z.string().min(1),
    vehicleType: z.string().nullable(),
    coverageArea: z.string().nullable(),
    publishedFareBdt: z.string().nullable(),
    fareNote: z.string(),
    sourceName: z.string().nullable(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
  })
  .strict()

export const EmergencyContactItemSchema = z
  .object({
    id: z.string().min(1),
    upazilaSlug: z.string().nullable(),
    upazilaName: z.string().nullable(),
    title: z.string().min(1),
    phone: z.string().min(1),
    category: z.string().min(1),
    is247: z.boolean(),
    sourceName: z.string().nullable(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
  })
  .strict()

export const HomeSummarySchema = z
  .object({
    counts: z.object({
      hospitals: z.number().int().nonnegative(),
      clinics: z.number().int().nonnegative(),
      doctors: z.number().int().nonnegative(),
      bloodBanks: z.number().int().nonnegative(),
      pharmacies: z.number().int().nonnegative(),
      ambulances: z.number().int().nonnegative(),
      tests: z.number().int().nonnegative(),
      emergencyContacts: z.number().int().nonnegative(),
    }),
    upazilas: z.array(UpazilaItemSchema),
    featuredEmergencyContacts: z.array(EmergencyContactItemSchema),
  })
  .strict()
