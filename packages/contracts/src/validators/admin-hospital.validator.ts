import { z } from "zod"

import {
  bdtAmountSchema,
  optionalText,
  requiredText,
} from "./admin-text.validator"

const stepNumberMessage = "ধাপ নম্বর ১ বা তার বেশি লিখুন।"
const sortOrder = z.number().int().min(0).max(9999)

const department = z.strictObject({
  name: requiredText(160, "বিভাগের নাম লিখুন।", 1),
  floorOrBuilding: optionalText(120),
  opdHours: optionalText(200),
  sortOrder,
})
const service = z.strictObject({
  serviceKey: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(80),
  label: requiredText(160, "সেবার নাম লিখুন।", 1),
})
const visitorStep = z.strictObject({
  stepNumber: z
    .number(stepNumberMessage)
    .int(stepNumberMessage)
    .positive(stepNumberMessage)
    .max(9999, stepNumberMessage),
  title: requiredText(160, "ধাপের শিরোনাম লিখুন।", 1),
  description: requiredText(1000, "এই ধাপে কী করতে হবে লিখুন।", 1),
  photoFileId: z.uuid().nullable(),
  imageAlt: optionalText(160),
  sortOrder,
})
const fee = z.strictObject({
  serviceName: requiredText(160, "সেবা বা টিকিটের নাম লিখুন।", 1),
  feeBdt: bdtAmountSchema,
  counterLocation: optionalText(160),
  sourceId: z.uuid().nullable(),
})

const uniqueList = <T>(rows: T[]) => new Set(rows).size === rows.length

export const AdminHospitalSectionsSchema = z.strictObject({
  facilityId: z.uuid(),
  version: z.number().int().positive(),
  departments: z.array(department.extend({ id: z.uuid() })),
  services: z.array(service.extend({ id: z.uuid() })),
  visitorSteps: z.array(visitorStep.extend({ id: z.uuid() })),
  fees: z.array(
    fee.extend({ id: z.uuid(), lastVerifiedAt: z.iso.datetime().nullable() }),
  ),
})

export const AdminHospitalSectionsUpdateSchema = z
  .strictObject({
    expectedVersion: z.number().int().positive(),
    departments: z.array(department).max(100).optional(),
    services: z
      .array(service)
      .max(100)
      .refine(
        (rows) => uniqueList(rows.map((row) => row.serviceKey)),
        "Duplicate service key",
      )
      .optional(),
    visitorSteps: z
      .array(visitorStep)
      .max(100)
      .superRefine((rows, context) => {
        const seen = new Set<number>()
        for (const [index, { stepNumber }] of rows.entries()) {
          if (seen.has(stepNumber))
            context.addIssue({
              code: "custom",
              path: [index, "stepNumber"],
              message: "এই ধাপ নম্বর আগে দেওয়া আছে। অন্য নম্বর লিখুন।",
            })
          seen.add(stepNumber)
        }
      })
      .optional(),
    /** Send the id of an existing fee to edit it in place; omit it for a new one. */
    fees: z
      .array(fee.extend({ id: z.uuid().optional() }))
      .max(100)
      .refine(
        (rows) => uniqueList(rows.flatMap((row) => (row.id ? [row.id] : []))),
        "Duplicate fee id",
      )
      .optional(),
  })
  .refine(
    ({ departments, services, visitorSteps, fees }) =>
      departments !== undefined ||
      services !== undefined ||
      visitorSteps !== undefined ||
      fees !== undefined,
    "Select at least one hospital section",
  )
