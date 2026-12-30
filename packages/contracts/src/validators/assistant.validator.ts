import { z } from "zod"

import { SpecialtyItemSchema } from "./common.validator"
import { DoctorSummarySchema } from "./doctor.validator"

export const AssistantQuestionSchema = z
  .object({
    problem: z
      .string()
      .trim()
      .min(5, "সমস্যাটি আরেকটু খুলে লিখুন।")
      .max(600, "৬০০ অক্ষরের মধ্যে লিখুন।"),
    patient: z.enum(["adult", "child", "pregnant", "elderly"]).optional(),
  })
  .strict()

/** Which department to visit. It never names an illness or a medicine. */
export const AssistantGuideSchema = z
  .object({
    isEmergency: z.boolean(),
    summary: z.string(),
    specialties: z.array(SpecialtyItemSchema).max(3),
    steps: z.array(z.string()).max(6),
    questionsForDoctor: z.array(z.string()).max(4),
    doctors: z.array(DoctorSummarySchema).max(6),
    /** "rules" when the model was unavailable or its answer was unusable. */
    source: z.enum(["ai", "rules"]),
  })
  .strict()
