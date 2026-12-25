import { z } from "zod"

const text = (max: number) => z.string().trim().min(1).max(max)
const optionalText = (max: number) => text(max).nullable()
const sortOrder = z.number().int().min(0).max(9999)

const department = z.strictObject({
  name: text(160),
  floorOrBuilding: optionalText(120),
  opdHours: optionalText(200),
  sortOrder,
})
const service = z.strictObject({
  serviceKey: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(80),
  label: text(160),
})
const visitorStep = z.strictObject({
  stepNumber: z.number().int().positive().max(9999),
  title: text(160),
  description: text(1000),
  photoFileId: z.uuid().nullable(),
  imageAlt: optionalText(160),
  sortOrder,
})
const fee = z.strictObject({
  serviceName: text(160),
  feeBdt: z
    .string()
    .regex(/^\d{1,10}(\.\d{1,2})?$/)
    .nullable(),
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
      .refine(
        (rows) => uniqueList(rows.map((row) => row.stepNumber)),
        "Duplicate step number",
      )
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
