import { z } from "zod"

export const FacilityTypeSchema = z.enum([
  "hospital",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
])

export const FacilitySummarySchema = z
  .object({
    id: z.string().min(1),
    facilityType: FacilityTypeSchema,
    nameBn: z.string().min(1),
    nameEn: z.string().min(1),
    upazila: z.string().min(1),
    googleMapsUrl: z
      .url()
      .refine((value) => /^https?:\/\//i.test(value))
      .nullable()
      .optional(),
    source: z.string().min(1),
    lastVerifiedAt: z.iso.datetime(),
    isStale: z.boolean(),
  })
  .strict()

export const FacilityDirectoryResponseSchema = z
  .object({
    items: z.array(FacilitySummarySchema),
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    hasMore: z.boolean(),
  })
  .strict()
