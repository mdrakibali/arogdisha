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
    entityType: z.enum(["hospital", "clinic_diagnostic", "doctor", "test"]),
    title: z.string().min(1),
    subtitle: z.string().nullable(),
    slug: z.string().min(1),
    upazila: z.string().nullable(),
  })
  .strict()
