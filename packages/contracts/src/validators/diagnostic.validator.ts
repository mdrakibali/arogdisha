import { z } from "zod"

import { VerificationStatusSchema } from "./common.validator"

export const TestPriceComparisonRowSchema = z
  .object({
    id: z.string().min(1),
    testId: z.string().min(1),
    testName: z.string().min(1),
    facilityId: z.string().min(1),
    facilitySlug: z.string().min(1),
    facilityName: z.string().min(1),
    /** Government hospitals and clinics publish rates side by side. */
    facilityType: z.enum(["hospital", "clinic_diagnostic"]),
    upazila: z.string().min(1),
    method: z.string().nullable().optional(),
    unit: z.string().nullable().optional(),
    priceBdt: z.string().nullable(),
    currency: z.literal("BDT"),
    verificationStatus: VerificationStatusSchema,
    sourceName: z.string().nullable().optional(),
    lastVerifiedAt: z.iso.datetime().nullable(),
    isStale: z.boolean().optional(),
  })
  .strict()
