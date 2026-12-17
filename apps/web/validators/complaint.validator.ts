import { z } from "zod"

export const complaintSubmissionSchema = z
  .object({
    facilityType: z
      .string()
      .trim()
      .min(1, { message: "অনুগ্রহ করে প্রতিষ্ঠানের ধরন নির্বাচন করুন।" }),
    facilityId: z
      .string()
      .trim()
      .min(1, { message: "অনুগ্রহ করে প্রতিষ্ঠান নির্বাচন করুন।" }),
    customFacilityName: z.string().trim().optional(),
    topic: z
      .string()
      .trim()
      .min(1, { message: "অনুগ্রহ করে অভিযোগের ধরন নির্বাচন করুন।" }),
    incidentDate: z.string().trim().optional(),
    description: z
      .string()
      .trim()
      .min(10, { message: "অনুগ্রহ করে অন্তত ১০ অক্ষরের বিবরণ লিখুন।" }),
    evidenceNote: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.facilityId === "custom" &&
      (!data.customFacilityName || data.customFacilityName.length < 2)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["customFacilityName"],
        message: "অনুগ্রহ করে প্রতিষ্ঠানের নাম লিখুন।",
      })
    }
  })

