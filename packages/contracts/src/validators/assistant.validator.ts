import { z } from "zod"

import {
  BloodGroupSchema,
  PublicBloodDonorSchema,
} from "./blood-donor.validator"
import { SpecialtyItemSchema } from "./common.validator"
import { SearchResultItemSchema } from "./directory.validator"
import { DoctorSummarySchema } from "./doctor.validator"

export const AssistantQuestionSchema = z
  .object({
    problem: z
      .string()
      .trim()
      .min(2, "কী দরকার, লিখুন।")
      .max(600, "৬০০ অক্ষরের মধ্যে লিখুন।"),
  })
  .strict()

/** What a person is looking for. "place" is a hospital or a clinic. */
export const AssistantTopicSchema = z.enum([
  "doctor",
  "test",
  "blood",
  "ambulance",
  "pharmacy",
  "place",
  "other",
])

/** A listed test, hospital, clinic, pharmacy, ambulance or blood bank. */
export const AssistantMatchSchema = SearchResultItemSchema.extend({
  phone: z.string().nullable(),
})

/** Where to go for a need. It never names an illness or a medicine. */
export const AssistantGuideSchema = z
  .object({
    topic: AssistantTopicSchema,
    isEmergency: z.boolean(),
    summary: z.string(),
    specialties: z.array(SpecialtyItemSchema).max(3),
    steps: z.array(z.string()).max(6),
    questionsForDoctor: z.array(z.string()).max(4),
    doctors: z.array(DoctorSummarySchema).max(6),
    matches: z.array(AssistantMatchSchema).max(6),
    donors: z.array(PublicBloodDonorSchema).max(6),
    /** The group named in a request for blood. */
    bloodGroup: BloodGroupSchema.nullable(),
    /** "rules" when the model was unavailable or its answer was unusable. */
    source: z.enum(["ai", "rules"]),
  })
  .strict()
