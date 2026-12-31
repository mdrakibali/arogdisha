import { z } from "zod"

import { WeekdaySchema } from "../constants/weekday.constant"
import {
  PublicationStatusSchema,
  SpecialtyItemSchema,
  VerificationStatusSchema,
} from "./common.validator"
import { FacilityTypeSchema } from "./facility.validator"

export const DoctorChamberSlotSchema = z
  .object({
    id: z.string().min(1),
    chamberId: z.string().min(1).optional(),
    weekday: WeekdaySchema,
    weekdayLabelBn: z.string().min(1).optional(),
    startTimeDhaka: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    endTimeDhaka: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    isActive: z.boolean(),
  })
  .strict()

export const DoctorChamberFacilityRefSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    name: z.string().min(1),
    facilityType: FacilityTypeSchema,
    latitude: z.string().nullable().optional(),
    longitude: z.string().nullable().optional(),
  })
  .strict()

export const DoctorChamberSummarySchema = z
  .object({
    id: z.string().min(1),
    chamberName: z.string().min(1),
    facilityId: z.string().min(1).nullable().optional(),
    facility: DoctorChamberFacilityRefSchema.nullable().optional(),
    upazilaName: z.string().min(1),
    upazilaSlug: z.string().min(1),
    address: z.string().nullable().optional(),
    googleMapsUrl: z
      .url()
      .refine((v) => /^https?:\/\//i.test(v))
      .nullable()
      .optional(),
    serialPhone: z.string().nullable().optional(),
    visitFeeBdt: z.string().nullable(),
    isPrimary: z.boolean(),
    slots: z.array(DoctorChamberSlotSchema),
    sourceName: z.string().nullable().optional(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean(),
  })
  .strict()

export const DoctorSummarySchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    fullName: z.string().min(1),
    degrees: z.string().min(1),
    bmdcRegistration: z.string().nullable().optional(),
    workplace: z.string().nullable().optional(),
    specialties: z.array(SpecialtyItemSchema),
    publicationStatus: PublicationStatusSchema,
    verificationStatus: VerificationStatusSchema,
    imageUrl: z.string().nullable().optional(),
    imageAlt: z.string().nullable().optional(),
    /** Summary of APPROVED patient reviews only. Never fabricated. */
    reviewStats: z
      .object({
        count: z.number().int().nonnegative(),
        average: z.number().min(0).max(5).nullable(),
      })
      .strict()
      .optional(),
    /** The chamber to show on a card, and how many more there are. */
    mainChamber: z
      .object({
        name: z.string().min(1),
        serialPhone: z.string().nullable(),
        visitFeeBdt: z.string().nullable(),
        slots: z.array(DoctorChamberSlotSchema),
        otherChambers: z.number().int().nonnegative(),
      })
      .strict()
      .nullable()
      .optional(),
  })
  .strict()

export const DoctorDetailSchema = DoctorSummarySchema.extend({
  chambers: z.array(DoctorChamberSummarySchema),
  approvedReviews: z.array(
    z.object({
      id: z.string().min(1),
      rating: z.number().int().min(1).max(5),
      visitContext: z.string().nullable(),
      comment: z.string().min(1),
      publishedAt: z.iso.datetime().nullable(),
    }),
  ),
}).strict()
