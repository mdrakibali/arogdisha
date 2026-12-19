import { z } from "zod"

import { AdminEmergencyContactInputSchema, AdminFacilityInputSchema } from "./admin-directory.validator"
import { PublicationStatusSchema, VerificationStatusSchema } from "./common.validator"

const version = z.number().int().positive()

export const AdminEmergencyContactItemSchema = z.strictObject({
  id: z.uuid(),
  title: z.string(),
  phone: z.string(),
  category: z.string(),
  is247: z.boolean(),
  upazilaId: z.uuid().nullable(),
  sourceId: z.uuid().nullable(),
  verificationStatus: VerificationStatusSchema,
  lastVerifiedAt: z.iso.datetime().nullable(),
  version,
})

export const AdminEmergencyContactUpdateSchema = AdminEmergencyContactInputSchema.partial().extend({
  expectedVersion: version,
  is247: z.boolean().optional(),
}).refine(({ expectedVersion: _, ...changes }) => Object.keys(changes).length > 0, "Supply a contact change")

const bloodBankService = z.strictObject({
  serviceName: z.string().trim().min(2).max(160),
  serviceFeeBdt: z.string().regex(/^\d{1,10}(\.\d{1,2})?$/).nullable(),
  sourceId: z.uuid().nullable(),
})

export const AdminBloodBankServicesSchema = z.strictObject({
  facilityId: z.uuid(),
  version,
  services: z.array(bloodBankService.extend({
    id: z.uuid(),
    version,
    verificationStatus: VerificationStatusSchema,
    lastVerifiedAt: z.iso.datetime().nullable(),
  })),
})

export const AdminBloodBankServicesUpdateSchema = z.strictObject({
  expectedVersion: version,
  services: z.array(bloodBankService).max(100),
})

export const AdminArchivedResultSchema = z.strictObject({
  id: z.uuid(),
  archived: z.literal(true),
})

const provenance = {
  verificationStatus: VerificationStatusSchema,
  lastVerifiedAt: z.iso.datetime().nullable(),
  sourceId: z.uuid().nullable(),
  version,
}
const timestamps = {
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
}
const identity = { id: z.uuid(), slug: z.string() }
const money = z.string().regex(/^\d+(\.\d{1,2})?$/).nullable()

export const AdminDoctorMutationSchema = z.strictObject({
  ...identity, ...provenance, ...timestamps,
  fullName: z.string(),
  degrees: z.string(),
  bmdcRegistration: z.string().nullable(),
  workplace: z.string().nullable(),
  photoFileId: z.uuid().nullable(),
  imageAlt: z.string().nullable(),
  publicationStatus: PublicationStatusSchema,
})

export const AdminFacilityMutationSchema = z.strictObject({
  ...identity, ...provenance, ...timestamps,
  facilityType: AdminFacilityInputSchema.shape.facilityType,
  name: z.string(),
  upazilaId: z.uuid(),
  phonePrimary: z.string().nullable(),
  phoneSecondary: z.string().nullable(),
  email: z.string().nullable(),
  overview: z.string().nullable(),
  openingHours: z.string().nullable(),
  photoFileId: z.uuid().nullable(),
  imageAlt: z.string().nullable(),
  dghsCode: z.string().nullable(),
  licenseNo: z.string().nullable(),
  publicationStatus: PublicationStatusSchema,
})

export const AdminAmbulanceMutationSchema = z.strictObject({
  ...identity, ...provenance, ...timestamps,
  name: z.string(),
  upazilaId: z.uuid(),
  phonePrimary: z.string().nullable(),
  phoneSecondary: z.string().nullable(),
  vehicleType: z.string().nullable(),
  coverageArea: z.string().nullable(),
  publishedFareBdt: money,
  publicationStatus: PublicationStatusSchema,
})

export const AdminChamberMutationSchema = z.strictObject({
  id: z.uuid(), ...provenance, ...timestamps,
  doctorId: z.uuid(),
  facilityId: z.uuid().nullable(),
  chamberName: z.string(),
  upazilaId: z.uuid(),
  serialPhone: z.string().nullable(),
  visitFeeBdt: money,
  isPrimary: z.boolean(),
  isActive: z.boolean(),
})

export const AdminTestPriceHistoryItemSchema = z.strictObject({
  id: z.uuid(),
  testPriceId: z.uuid(),
  previousPriceBdt: money,
  newPriceBdt: money,
  sourceId: z.uuid().nullable(),
  changedByUserId: z.string().nullable(),
  recordedAt: z.iso.datetime(),
})
