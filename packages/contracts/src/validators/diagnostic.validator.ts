import { z } from "zod"

import { VerificationStatusSchema } from "./common.validator"
import { ThakurgaonUpazilaSchema } from "./facility.validator"

export const TestPriceComparisonRowSchema = z
  .object({
    id: z.string().min(1),
    testId: z.string().min(1),
    testName: z.string().min(1),
    facilityId: z.string().min(1),
    facilitySlug: z.string().min(1),
    facilityName: z.string().min(1),
    upazila: ThakurgaonUpazilaSchema,
    method: z.string().nullable().optional(),
    unit: z.string().nullable().optional(),
    priceBdt: z.string().nullable(),
    verificationStatus: VerificationStatusSchema,
    sourceName: z.string().nullable().optional(),
    lastVerifiedAt: z.iso.datetime().nullable(),
  })
  .strict()

