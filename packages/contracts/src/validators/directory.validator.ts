import { z } from "zod"

import {
  PublicationStatusSchema,
  VerificationStatusSchema,
} from "./common.validator"
import { ThakurgaonUpazilaSchema } from "./facility.validator"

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
    upazila: ThakurgaonUpazilaSchema,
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
