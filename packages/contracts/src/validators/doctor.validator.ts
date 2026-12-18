import { z } from "zod"

import { WeekdaySchema } from "../constants/weekday.constant"
import {
  PublicationStatusSchema,
  PublishedReviewItemSchema,
  SpecialtyItemSchema,
  VerificationStatusSchema,
} from "./common.validator"
import { ThakurgaonUpazilaSchema } from "./facility.validator"

export const DoctorChamberSlotSchema = z
  .object({
    id: z.string().min(1),
    weekday: WeekdaySchema,
    startTimeDhaka: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    endTimeDhaka: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    isActive: z.boolean(),
  })
  .strict()

export const DoctorChamberSummarySchema = z
  .object({
    id: z.string().min(1),
    chamberName: z.string().min(1),
    upazila: ThakurgaonUpazilaSchema,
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
  })
  .strict()

export const DoctorDetailSchema = DoctorSummarySchema.extend({
  chambers: z.array(DoctorChamberSummarySchema),
  approvedReviews: z.array(PublishedReviewItemSchema),
}).strict()

